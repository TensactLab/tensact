import { NextRequest, NextResponse } from "next/server";

/**
 * Collaborator applications. Personal data is NOT stored in Sanity.
 * Set PARTNERS_WEBHOOK_URL to any service that accepts a JSON POST (Formspree, Zapier, Make, your own endpoint).
 */
export async function POST(req: NextRequest) {
  let f: Record<string, string>;
  try {
    const b = (await req.json()) as Record<string, unknown>;
    if (b.website) return NextResponse.json({ ok: true }); // honeypot
    const s = (k: string, max: number) => (typeof b[k] === "string" ? (b[k] as string).trim().slice(0, max) : "");
    f = { first: s("first", 80), last: s("last", 80), email: s("email", 254).toLowerCase(), org: s("org", 120), website: s("website_url", 300), category: s("category", 120), role: s("role", 120), message: s("message", 5000) };
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!f.org || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  const hook = process.env.PARTNERS_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  try {
    const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ ...f, source: "tensact-site-collaborator" }) });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
}
