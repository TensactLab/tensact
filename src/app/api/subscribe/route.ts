import { NextRequest, NextResponse } from "next/server";

/**
 * Newsletter sign-up. Emails are personal data and are NOT stored in Sanity (its datasets are public).
 * Set NEWSLETTER_WEBHOOK_URL in Vercel to any service that accepts a JSON POST (Formspree, Zapier,
 * Make, Buttondown automations, your own endpoint). The body sent is { "email": "...", "source": "tensact-site" }.
 */
export async function POST(req: NextRequest) {
  let email = "";
  try {
    const body = (await req.json()) as { email?: unknown; website?: unknown };
    if (body.website) return NextResponse.json({ ok: true }); // honeypot filled: pretend success
    email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  } catch {
    return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) || email.length > 254) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });

  const hook = process.env.NEWSLETTER_WEBHOOK_URL;
  if (!hook) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  try {
    const res = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ email, source: "tensact-site" }) });
    if (!res.ok) throw new Error(String(res.status));
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  }
}
