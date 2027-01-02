"use client";

import { useState } from "react";
import { Turnstile, turnstileToken } from "@/components/ui/Turnstile";

type State = "idle" | "sending" | "done" | "invalid" | "check" | "unavailable";
const FOR = ["Apply to attend", "Apply to speak", "Apply to partner"];

const MSG: Record<State, string> = {
  idle: "We use your details only to review this request. Read our privacy policy for how.",
  sending: "",
  done: "Thank you. We have your request and will reply by email.",
  invalid: "Please complete every required field with a valid email address.",
  check: "Confirm you are human below and it will go through automatically.",
  unavailable: "Requests are not available right now. Please write to us through the contact page.",
};

export function EventRegisterForm({ event, initialFor }: { event: string; initialFor: string }) {
  const [state, setState] = useState<State>("idle");
  const [ask, setAsk] = useState(false); // the security check appears only after the visitor presses send
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries());
    if (!turnstileToken(form)) { setAsk(true); setState("check"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/events/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : res.status === 403 ? "check" : "unavailable");
    } catch { setState("unavailable"); } finally { setAsk(false); }
  }
  return (
    <form className="af" onSubmit={submit} noValidate>
      <input type="hidden" name="event" value={event} />
      <div className="cf-grid">
        <label className="cf-field"><span>First name <i>Required</i></span><input name="first" required autoComplete="given-name" maxLength={80} /></label>
        <label className="cf-field"><span>Last name <i>Required</i></span><input name="last" required autoComplete="family-name" maxLength={80} /></label>
      </div>
      <label className="cf-field"><span>Email <i>Required</i></span><input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <div className="cf-grid">
        <label className="cf-field"><span>Organisation <i>Required</i></span><input name="org" required autoComplete="organization" maxLength={120} /></label>
        <label className="cf-field"><span>Role <i>Required</i></span><input name="role" required autoComplete="organization-title" maxLength={120} /></label>
      </div>
      <label className="cf-field"><span>LinkedIn profile</span><input name="linkedin" placeholder="linkedin.com/in/…" maxLength={300} /></label>
      <div className="cf-grid">
        <label className="cf-field"><span>City <i>Required</i></span><input name="city" required autoComplete="address-level2" maxLength={80} /></label>
        <label className="cf-field"><span>Country <i>Required</i></span><input name="country" required autoComplete="country-name" maxLength={80} /></label>
      </div>
      <fieldset className="cf-field af-source">
        <legend>What you are applying for <i>Required</i></legend>
        <div>{FOR.map((f) => <label key={f}><input type="radio" name="applying" value={f} defaultChecked={f === initialFor} required /><span>{f}</span></label>)}</div>
      </fieldset>
      <label className="cf-field"><span>Message</span><textarea name="message" rows={5} maxLength={5000} /></label>
      <label className="af-check"><input type="checkbox" name="updates" value="yes" /><span>Receive updates about events</span></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      {ask && <Turnstile />}
      <div><button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send request"}</button></div>
      <p className="af-note" role="status" aria-live="polite">{MSG[state]}</p>
    </form>
  );
}
