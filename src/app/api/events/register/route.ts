import { NextRequest, NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clean, clientInfo, rateLimited, saveSubmission, submissionsConfigured } from "@/lib/submissions";
import { notifySubmission } from "@/lib/notify";

/** Event requests (attend, speak, partner). Stored in Supabase (table submissions, type "event_request"). */
export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = (await req.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const s = (k: string, max: number) => clean(b[k], max);
  const f = { event: s("event", 160), first: s("first", 80), last: s("last", 80), email: s("email", 254).toLowerCase(), org: s("org", 120), role: s("role", 120), linkedin: s("linkedin", 300), city: s("city", 80), country: s("country", 80), applying: s("applying", 40), message: s("message", 5000), updates: s("updates", 3) };
  if (!f.event || !f.first || !f.last || !f.org || !f.role || !f.city || !f.country || !f.applying || !EMAIL_RE.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!submissionsConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const info = clientInfo(req);
  const human = await verifyTurnstile(b["cf-turnstile-response"], info.ip);
  if (human === "not_configured") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (human !== "ok") return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });
  if (await rateLimited("submissions", info.ipHash)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const name = `${f.first} ${f.last}`;
  const r = await saveSubmission({
    type: "event_request", name, email: f.email, organisation: f.org, subject: `${f.applying}: ${f.event}`, message: f.message,
    payload: { event: f.event, applying: f.applying, role: f.role, linkedin: f.linkedin, city: f.city, country: f.country, updates: f.updates }, info,
  });
  if (!r.ok) return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  await notifySubmission({ ...r.data, type: "event_request", name, email: f.email, subject: `${f.applying}: ${f.event}`, message: f.message });
  return NextResponse.json({ ok: true, reference: r.data.reference });
}
