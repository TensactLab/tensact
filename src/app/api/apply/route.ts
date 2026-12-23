import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MAX_CV = 4 * 1024 * 1024; // Vercel functions accept request bodies up to 4.5 MB

/**
 * Job applications. Personal data and CVs are NOT stored in Sanity.
 * Set CAREERS_WEBHOOK_URL to any service that accepts a multipart POST (Formspree, Make, Zapier, your own endpoint).
 * Fields: role, name, email, city, country, linkedin, x, message, source, and the file "cv".
 */
export async function POST(req: NextRequest) {
  let form: FormData;
  try { form = await req.formData(); } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (form.get("website")) return NextResponse.json({ ok: true }); // honeypot
  const s = (k: string, max: number) => { const v = form.get(k); return typeof v === "string" ? v.trim().slice(0, max) : ""; };
  const out = { role: s("role", 160), name: s("name", 120), email: s("email", 254).toLowerCase(), city: s("city", 80), country: s("country", 80), linkedin: s("linkedin", 300), x: s("x", 120), message: s("message", 5000), source: s("source", 80) };
  const cv = form.get("cv");
  const ok = out.name && out.city && out.country && out.linkedin && out.message.length >= 20 && out.source && /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(out.email) && cv instanceof File && cv.size > 0;
  if (!ok) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const file = cv as File;
  if (file.size > MAX_CV) return NextResponse.json({ ok: false, error: "too_large" }, { status: 413 });
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) return NextResponse.json({ ok: false, error: "not_pdf" }, { status: 415 });

  const hook = process.env.CAREERS_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  try {
    const body = new FormData();
    for (const [k, v] of Object.entries(out)) body.append(k, v);
    body.append("cv", file, file.name);
    const res = await fetch(hook, { method: "POST", headers: { Accept: "application/json" }, body });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
}
