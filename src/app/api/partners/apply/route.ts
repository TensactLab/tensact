import { NextRequest, NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clean, clientInfo, rateLimited, saveSubmission, submissionsConfigured } from "@/lib/submissions";
import { notifySubmission } from "@/lib/notify";

/** Collaborator / partnership applications. Stored in Supabase (table submissions, type "collaborator_application"). */
export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = (await req.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const s = (k: string, max: number) => clean(b[k], max);
  const f = { first: s("first", 80), last: s("last", 80), email: s("email", 254).toLowerCase(), org: s("org", 120), website: s("website_url", 300), category: s("category", 120), role: s("role", 120), message: s("message", 5000) };
  if (!f.org || !EMAIL_RE.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!submissionsConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const info = clientInfo(req);
  const human = await verifyTurnstile(b["cf-turnstile-response"], info.ip);
  if (human === "not_configured") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (human !== "ok") return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });
  if (await rateLimited("submissions", info.ipHash)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const name = `${f.first} ${f.last}`.trim();
  const r = await saveSubmission({ type: "collaborator_application", name, email: f.email, organisation: f.org, subject: f.category, message: f.message, payload: { website: f.website, category: f.category, role: f.role }, info });
  if (!r.ok) return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  await notifySubmission({ ...r.data, type: "collaborator_application", name, email: f.email, subject: f.category, message: f.message });
  return NextResponse.json({ ok: true, reference: r.data.reference });
}
