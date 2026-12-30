import { NextRequest, NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clean, clientInfo, deleteSubmission, rateLimited, saveAttachment, saveSubmission, submissionsConfigured } from "@/lib/submissions";
import { notifySubmission } from "@/lib/notify";

export const runtime = "nodejs";

const MAX_CV = 4 * 1024 * 1024; // Vercel functions accept request bodies up to 4.5 MB

/** Job applications. Stored in Supabase (type "job_application"); the CV goes to the PRIVATE bucket "submission-attachments". */
export async function POST(req: NextRequest) {
  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (form.get("website")) return NextResponse.json({ ok: true }); // honeypot
  const s = (k: string, max: number) => clean(form.get(k), max);
  const f = { role: s("role", 160), name: s("name", 120), email: s("email", 254).toLowerCase(), city: s("city", 80), country: s("country", 80), linkedin: s("linkedin", 300), x: s("x", 120), message: s("message", 5000), source: s("source", 80) };
  const cv = form.get("cv");
  const ok = f.name && f.city && f.country && f.linkedin && f.message.length >= 20 && f.source && EMAIL_RE.test(f.email) && cv instanceof File && cv.size > 0;
  if (!ok) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const file = cv as File;
  if (file.size > MAX_CV) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  const bytes = await file.arrayBuffer();
  // Check the real content, not only the name: a PDF starts with "%PDF".
  if (new TextDecoder().decode(bytes.slice(0, 5)) !== "%PDF-") return NextResponse.json({ ok: false, error: "not_pdf" }, { status: 415 });
  if (!submissionsConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const info = clientInfo(req);
  const human = await verifyTurnstile(form.get("cf-turnstile-response"), info.ip);
  if (human === "not_configured") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (human !== "ok") return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });
  if (await rateLimited("submissions", info.ipHash, 5, 10)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const r = await saveSubmission({
    type: "job_application", name: f.name, email: f.email, subject: f.role, message: f.message,
    payload: { role: f.role, city: f.city, country: f.country, linkedin: f.linkedin, x: f.x, heard_from: f.source }, info,
  });
  if (!r.ok) return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  if (!(await saveAttachment(r.data.id, { name: file.name, type: "application/pdf", bytes }))) {
    await deleteSubmission(r.data.id); // no half-saved applications: the person is told to try again
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
  await notifySubmission({ ...r.data, type: "job_application", name: f.name, email: f.email, subject: f.role, message: f.message });
  return NextResponse.json({ ok: true, reference: r.data.reference });
}
