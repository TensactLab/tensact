"use client";

import { useState } from "react";

type State = "idle" | "sending" | "done" | "invalid" | "unavailable";

export function NewsletterForm({ placeholder, button, note }: { placeholder: string; button: string; note: string }) {
  const [state, setState] = useState<State>("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setState("sending");
    try {
      const res = await fetch("/api/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: data.get("email"), website: data.get("website"), consent: note }) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : "unavailable");
    } catch { setState("unavailable"); }
  }
  const msg = state === "done" ? "Thank you. You are subscribed." : state === "invalid" ? "Please enter a valid email address." : state === "unavailable" ? "Sign-up is not available right now. Please try again later." : note;
  return (
    <form className="nl-form" onSubmit={submit} noValidate>
      <div className="nl-row">
        <label className="sr-only" htmlFor="nl-email">Email address</label>
        <input id="nl-email" name="email" type="email" required autoComplete="email" placeholder={placeholder} />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
        <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : button}</button>
      </div>
      <p className="nl-note" role="status" aria-live="polite">{msg}</p>
    </form>
  );
}
