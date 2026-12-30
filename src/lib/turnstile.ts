/**
 * Server-side verification of the Cloudflare Turnstile token sent with every form.
 * Env: TURNSTILE_SECRET_KEY (server only) and NEXT_PUBLIC_TURNSTILE_SITE_KEY (browser).
 * Without the secret, production refuses every form (fail closed); development accepts so local work is possible.
 */
export type TurnstileResult = "ok" | "failed" | "not_configured";

export async function verifyTurnstile(token: unknown, ip?: string): Promise<TurnstileResult> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return process.env.NODE_ENV === "production" ? "not_configured" : "ok";
  if (typeof token !== "string" || token.length < 10 || token.length > 2048) return "failed";
  try {
    const body = new URLSearchParams({ secret, response: token });
    if (ip && ip !== "unknown") body.set("remoteip", ip);
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", body, cache: "no-store", signal: AbortSignal.timeout(8000) });
    if (!res.ok) return "failed";
    return ((await res.json()) as { success?: boolean }).success ? "ok" : "failed";
  } catch {
    return "failed";
  }
}
