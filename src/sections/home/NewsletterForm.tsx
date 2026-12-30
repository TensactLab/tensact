"use client";

import { useState } from "react";
import { Turnstile, resetTurnstile, turnstileToken } from "@/components/ui/Turnstile";

type State = "idle" | "sending" | "done" | "invalid" | "check" | "unavailable";

export function NewsletterForm({ placeholder, button, note }: { placeholder: string; button: string; note: string }) {
  const [state, setState] = useState<State>("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    if (!turnstileToken(form)) { setState("check"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), website: data.get("website"), consent: note, "cf-turnstile-response": data.get("cf-turnstile-response") }) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : res.status === 403 ? "check" : "unavailable");
    } catch { setState("unavailable"); } finally { resetTurnstile(form); }
  }
  const msg = state === "done" ? "Thank you. You are subscribed." : state === "invalid" ? "Please enter a valid email address." : state === "check" ? "Please complete the security check, then subscribe again." : state === "unavailable" ? "Sign-up is not available right now. Please try again later." : note;
  return (
    <form className="nl-form" onSubmit={submit} noValidate>
      <div className="nl-row">
        <label className="sr-only" htmlFor="nl-email">Email address</label>
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder={placeholder} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : button}</button>
      </div>
      <Turnstile compact />
      <p className="nl-note" role="status" aria-live="polite">{msg}</p>
    </form>
  );
}
