
/**
 * Email notifications through Resend. DORMANT until RESEND_API_KEY and RESEND_FROM are set: without them every call
 * returns quietly and nothing changes. It never throws, so an email problem can never lose a submission.
 *
 * Env: RESEND_API_KEY, RESEND_FROM ("Tensact Lab <hello@yourdomain>"), NOTIFY_EMAIL (internal inbox, optional),
 *      SEND_RECEIPTS=true (also email the visitor a receipt, optional).
 * Every send is logged in public.submission_messages (direction "outbound") so the admin app can show the thread.
 */
const env = (n: string) => process.env[n]?.trim();
export const notifyConfigured = () => Boolean(env("RESEND_API_KEY") && env("RESEND_FROM"));

async function send(to: string, subject: string, text: string): Promise<{ id?: string; error?: string }> {
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST", headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: env("RESEND_FROM"), to: [to], subject, text }),
    });
    const j = (await res.json().catch(() => ({}))) as { id?: string; message?: string };
    return res.ok ? { id: j.id } : { error: j.message ?? `HTTP ${res.status}` };
  } catch (e) { return { error: e instanceof Error ? e.message : "failed" }; }
}

async function log(submissionId: string, to: string, subject: string, body: string, r: { id?: string; error?: string }) {
  const url = (env("SUPABASE_URL") ?? env("NEXT_PUBLIC_SUPABASE_URL"))?.replace(/\/+$/, "");
  const k = env("SUPABASE_SERVICE_ROLE_KEY") ?? env("SUPABASE_SECRET_KEY");
  if (!url || !k) return;
  try {
    await fetch(`${url}/rest/v1/submission_messages`, {
      method: "POST", headers: { apikey: k, ...(k.startsWith("eyJ") ? { Authorization: `Bearer ${k}` } : {}), "Content-Type": "application/json" },
      body: JSON.stringify({ submission_id: submissionId, direction: "outbound", provider: "resend", provider_message_id: r.id ?? null, from_address: env("RESEND_FROM"), to_address: to, subject, body, status: r.id ? "sent" : "failed", error: r.error ?? null }),
    });
  } catch { /* logging must never break a submission */ }
}

/** Called after a submission is stored. Fire-and-forget safe. */
export async function notifySubmission(s: { id: string; reference: string; type: string; name?: string; email: string; subject?: string; message?: string }) {
  if (!notifyConfigured()) return;
  const internal = env("NOTIFY_EMAIL");
  if (internal) {
    const subject = `[${s.reference}] New ${s.type.replace(/_/g, " ")}${s.name ? ` from ${s.name}` : ""}`;
    const body = `${s.name ?? ""} <${s.email}>\n${s.subject ? `${s.subject}\n` : ""}\n${(s.message ?? "").slice(0, 2000)}`;
    await log(s.id, internal, subject, body, await send(internal, subject, body));
  }
  if (env("SEND_RECEIPTS") === "true") {
    const subject = `We received your message (${s.reference})`;
    const body = `Hello${s.name ? ` ${s.name}` : ""},\n\nThank you for writing to Tensact Lab. We have your submission (reference ${s.reference}) and will reply by email.\n\nTensact Lab`;
    await log(s.id, s.email, subject, body, await send(s.email, subject, body));
  }
}
