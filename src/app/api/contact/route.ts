import { NextRequest, NextResponse } from "next/server";

/**
 * Contact form. Messages are personal data and are NOT stored in Sanity (its datasets are public).
 * Set CONTACT_WEBHOOK_URL in Vercel to any service that accepts a JSON POST (Formspree, Zapier, Make,
 * a Slack/Discord relay, your own endpoint). Body: { name, email, topic, message, source }.
 */
export async function POST(req: NextRequest) {
  let f: { name: string; email: string; topic: string; message: string };
  try {
    const b = (await req.json()) as Record<string, unknown>;
    if (b.website) return NextResponse.json({ ok: true }); // honeypot
    const s = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
    f = { name: s(b.name, 120), email: s(b.email, 254).toLowerCase(), topic: s(b.topic, 120), message: s(b.message, 5000) };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!f.name || f.message.length < 10 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const hook = process.env.CONTACT_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  try {
    const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...f, source: "tensact-site" }) });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
}
