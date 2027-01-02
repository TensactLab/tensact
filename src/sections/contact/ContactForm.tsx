"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";
import { Turnstile, turnstileToken } from "@/components/ui/Turnstile";

type State = "idle" | "sending" | "done" | "invalid" | "check" | "unavailable";

export function ContactForm({ topics, note, email }: { topics: string[]; note: string; email: string }) {
  const [state, setState] = useState<State>("idle");
  const [ask, setAsk] = useState(false); // the security check appears only after the visitor presses send
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries());
    if (!turnstileToken(form)) { setAsk(true); setState("check"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : res.status === 403 ? "check" : "unavailable");
    } catch { setState("unavailable"); } finally { setAsk(false); }
  }
  const msg =
    state === "done" ? "Thank you. Your message was sent."
    : state === "invalid" ? "Please add your name, a valid email and a message of at least 10 characters."
    : state === "check" ? "Confirm you are human below and it will go through automatically."
    : state === "unavailable" ? `The form is not available right now. Please write to ${email}.`
    : note;
  return (
    <form className="cf" onSubmit={submit} noValidate>
      <div className="cf-grid">
        <label className="cf-field"><span>Name</span><input name="name" required autoComplete="name" maxLength={120} /></label>
        <label className="cf-field"><span>Email</span><input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      </div>
      <div className="cf-field"><span id="cf-topic">Topic</span>
        <Select name="topic" options={topics} labelledBy="cf-topic" />
      </div>
      <label className="cf-field"><span>Message</span><textarea name="message" rows={7} required maxLength={5000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      {ask && <Turnstile />}
      <div className="cf-foot">
        <p role="status" aria-live="polite">{msg}</p>
        <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send message"}</button>
      </div>
    </form>
  );
}
