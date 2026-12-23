import { NextRequest, NextResponse } from "next/server";

/**
 * Event invite requests. Personal data is NOT stored in Sanity.
 * Set EVENTS_WEBHOOK_URL to any service that accepts a JSON POST (Formspree, Zapier, Make, your own endpoint).
 */
export async function POST(req: NextRequest) {
  let f: Record<string, string>;
  try {
    const b = (await req.json()) as Record<string, unknown>;
    if (b.website) return NextResponse.json({ ok: true }); // honeypot
    const s = (k: string, max: number) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
    f = { event: s("event", 160), first: s("first", 80), last: s("last", 80), email: s("email", 254).toLowerCase(), org: s("org", 120), role: s("role", 120), linkedin: s("linkedin", 300), city: s("city", 80), country: s("country", 80), applying: s("applying", 40), message: s("message", 5000), updates: s("updates", 3) };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!f.event || !f.first || !f.last || !f.org || !f.role || !f.city || !f.country || !f.applying || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const hook = process.env.EVENTS_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  try {
    const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...f, source: "tensact-site" }) });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
}
