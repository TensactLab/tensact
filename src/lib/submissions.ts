import { createHash } from "node:crypto";
import type { NextRequest } from "next/server";

/**
 * Server-side storage of every website form in Supabase (see supabase/migrations/0002_submissions.sql).
 * Uses the SERVICE-ROLE key, which bypasses Row Level Security. It exists only in server environment variables
 * and is never sent to a browser. Public visitors have no database access of their own.
 */
const env = (...n: string[]) => n.map((k) => process.env[k]).find((v) => v && v.trim())?.trim();
const base = () => env("SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_URL")?.replace(/\/+$/, "").replace(/\/rest\/v1$/, "");
const key = () => env("SUPABASE_SERVICE_ROLE_KEY", "SUPABASE_SECRET_KEY");

export const BUCKET = "submission-attachments";
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const submissionsConfigured = () => Boolean(base() && key());

function headers(extra: Record<string, string> = {}): Record<string, string> {
  const k = key() as string;
  // Legacy keys are JWTs (both headers); the newer "sb_secret_" keys go in apikey only.
  return { apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}), ...extra };
}

export type Result<T = unknown> = { ok: true; data: T } | { ok: false; status: number; code?: string };

async function rest<T>(method: string, path: string, body?: unknown, extra: Record<string, string> = {}): Promise<Result<T>> {
  try {
    const res = await fetch(`${base()}/rest/v1/${path}`, {
      method,
      headers: headers({ "Content-Type": "application/json", Accept: "application/json", ...extra }),
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) {
      let code: string | undefined;
      try { code = ((await res.json()) as { code?: string }).code; } catch { /* empty */ }
      return { ok: false, status: res.status, code };
    }
    const text = await res.text();
    return { ok: true, data: (text ? JSON.parse(text) : null) as T };
  } catch {
    return { ok: false, status: 0 };
  }
}

/** String field from untrusted input: trimmed, control characters removed, length capped. */
export const clean = (v: unknown, max: number) => (typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "");

export function clientInfo(req: NextRequest) {
  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || req.headers.get("x-real-ip") || "unknown";
  const salt = env("SUBMISSION_HASH_SALT") ?? "tensact-default-salt";
  return {
    ip,
    ipHash: createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32),
    userAgent: clean(req.headers.get("user-agent"), 300),
    path: clean(req.headers.get("referer") ? safePath(req.headers.get("referer") as string) : "", 200),
  };
}
function safePath(u: string) { try { return new URL(u).pathname; } catch { return ""; } }

/** True when this visitor (hashed address) has sent too many forms recently. Fails open if the check itself fails. */
export async function rateLimited(table: "submissions" | "newsletter_subscribers", ipHash: string, max = 8, minutes = 10): Promise<boolean> {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  try {
    const res = await fetch(`${base()}/rest/v1/${table}?select=id&ip_hash=eq.${ipHash}&created_at=gte.${encodeURIComponent(since)}`, {
      method: "HEAD", headers: headers({ Prefer: "count=exact", Range: "0-0" }), cache: "no-store",
    });
    const total = Number((res.headers.get("content-range") ?? "").split("/")[1]);
    return Number.isFinite(total) && total >= max;
  } catch { return false; }
}

export interface NewSubmission {
  type: "contact" | "job_application" | "event_request" | "collaborator_application" | "research_enquiry" | "contributor_application" | "project_submission";
  name?: string; email: string; organisation?: string; subject?: string; message?: string;
  payload?: Record<string, unknown>;
  info: ReturnType<typeof clientInfo>;
}

export async function saveSubmission(s: NewSubmission): Promise<Result<{ id: string; reference: string }>> {
  const r = await rest<{ id: string; reference: string }[]>("POST", "submissions", {
    type: s.type, name: s.name || null, email: s.email, organisation: s.organisation || null, subject: s.subject || null, message: s.message || null,
    payload: s.payload ?? {}, source_path: s.info.path || null, ip_hash: s.info.ipHash, user_agent: s.info.userAgent || null,
  }, { Prefer: "return=representation" });
  if (!r.ok) return r;
  return { ok: true, data: r.data[0] };
}

export async function deleteSubmission(id: string) { await rest("DELETE", `submissions?id=eq.${id}`); }

/** Uploads a file to the PRIVATE bucket and records it. Returns false if either step fails. */
export async function saveAttachment(submissionId: string, file: { name: string; type: string; bytes: ArrayBuffer }): Promise<boolean> {
  const safe = file.name.replace(/[^A-Za-z0-9._-]+/g, "_").slice(-80) || "file.pdf";
  const path = `${submissionId}/${Date.now()}-${safe}`;
  try {
    const res = await fetch(`${base()}/storage/v1/object/${BUCKET}/${path}`, {
      method: "POST", headers: headers({ "Content-Type": file.type || "application/pdf", "x-upsert": "false" }), body: file.bytes, cache: "no-store",
    });
    if (!res.ok) return false;
  } catch { return false; }
  const r = await rest("POST", "submission_attachments", { submission_id: submissionId, bucket: BUCKET, path, file_name: file.name.slice(0, 200), content_type: file.type || "application/pdf", size_bytes: file.bytes.byteLength });
  return r.ok;
}

export async function subscribe(p: { email: string; consentText: string; source: string; info: ReturnType<typeof clientInfo> }): Promise<Result<{ status: "subscribed" | "already" }>> {
  const r = await rest("POST", "newsletter_subscribers", {
    email: p.email, consent_given: true, consent_text: p.consentText, consent_version: "1", consent_source: p.source || null, ip_hash: p.info.ipHash, user_agent: p.info.userAgent || null,
  });
  if (r.ok) return { ok: true, data: { status: "subscribed" } };
  if (r.code === "23505" || r.status === 409) {
    // Already on the list. If they had unsubscribed, a fresh sign-up with fresh consent re-subscribes them.
    await rest("PATCH", `newsletter_subscribers?email=ilike.${encodeURIComponent(p.email.replace(/[%_*]/g, ""))}&status=neq.subscribed`, {
      status: "subscribed", consent_given: true, consent_text: p.consentText, consent_at: new Date().toISOString(), subscribed_at: new Date().toISOString(), unsubscribed_at: null,
    });
    return { ok: true, data: { status: "already" } };
  }
  return r;
}
