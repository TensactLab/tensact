import { NextRequest, NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clean, clientInfo, rateLimited, saveSubmission, submissionsConfigured } from "@/lib/submissions";
import { notifySubmission } from "@/lib/notify";

/** Contact form. Stored in Supabase (table submissions, type "contact"). */
export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = (await req.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const f = { name: clean(b.name, 120), email: clean(b.email, 254).toLowerCase(), topic: clean(b.topic, 120), message: clean(b.message, 5000) };
  if (!f.name || f.message.length < 10 || !EMAIL_RE.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!submissionsConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const info = clientInfo(req);
  const human = await verifyTurnstile(b["cf-turnstile-response"], info.ip);
  if (human === "not_configured") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (human !== "ok") return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });
  if (await rateLimited("submissions", info.ipHash)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const r = await saveSubmission({ type: "contact", name: f.name, email: f.email, subject: f.topic, message: f.message, payload: { topic: f.topic }, info });
  if (!r.ok) return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  await notifySubmission({ ...r.data, type: "contact", name: f.name, email: f.email, subject: f.topic, message: f.message });
  return NextResponse.json({ ok: true, reference: r.data.reference });
}
