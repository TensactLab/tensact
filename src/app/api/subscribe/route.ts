import { NextRequest, NextResponse } from "next/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { EMAIL_RE, clean, clientInfo, rateLimited, subscribe, submissionsConfigured } from "@/lib/submissions";

const DEFAULT_CONSENT = "I agree to receive the Tensact Lab newsletter by email and can unsubscribe at any time.";

/**
 * Newsletter sign-up. Stored in its own table (newsletter_subscribers), separate from form submissions, together with the
 * consent given: the wording shown next to the form, when, and the page. Submitting the form is the consent action.
 */
export async function POST(req: NextRequest) {
  let b: Record<string, unknown>;
  try { b = (await req.json()) as Record<string, unknown>; } catch { return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 }); }
  if (b.website) return NextResponse.json({ ok: true }); // honeypot
  const email = clean(b.email, 254).toLowerCase();
  if (!EMAIL_RE.test(email)) return NextResponse.json({ ok: false, error: "invalid" }, { status: 400 });
  if (!submissionsConfigured()) return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });

  const info = clientInfo(req);
  const human = await verifyTurnstile(b["cf-turnstile-response"], info.ip);
  if (human === "not_configured") return NextResponse.json({ ok: false, error: "not_configured" }, { status: 503 });
  if (human !== "ok") return NextResponse.json({ ok: false, error: "captcha" }, { status: 403 });
  if (await rateLimited("newsletter_subscribers", info.ipHash, 10, 10)) return NextResponse.json({ ok: false, error: "rate_limited" }, { status: 429 });
  const shown = clean(b.consent, 400);
  const r = await subscribe({ email, consentText: shown ? `${shown} (subscribe form)` : DEFAULT_CONSENT, source: info.path, info });
  if (!r.ok) return NextResponse.json({ ok: false, error: "failed" }, { status: 502 });
  return NextResponse.json({ ok: true });
}
