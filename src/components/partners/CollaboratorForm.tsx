"use client";

import { useState } from "react";
import { Select } from "@/components/ui/Select";
import { Turnstile, turnstileToken } from "@/components/ui/Turnstile";

type State = "idle" | "sending" | "done" | "invalid" | "check" | "unavailable";
const MSG: Record<State, string> = {
  idle: "Only our team reads this, and it is never used for marketing.",
  sending: "",
  done: "Thank you. We have your details and a member of our team will reply by email.",
  invalid: "Please complete every required field with a valid email address.",
  check: "Confirm you are human below and it will go through automatically.",
  unavailable: "Applications are not available right now. Please write to us through the contact page.",
};

export function CollaboratorForm({ categories }: { categories: string[] }) {
  const [state, setState] = useState<State>("idle");
  const [ask, setAsk] = useState(false); // the security check appears only after the visitor presses send
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries());
    if (!turnstileToken(form)) { setAsk(true); setState("check"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/partners/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : res.status === 403 ? "check" : "unavailable");
    } catch { setState("unavailable"); } finally { setAsk(false); }
  }
  return (
    <form className="af" onSubmit={submit} noValidate>
      <div className="cf-grid">
        <label className="cf-field"><span>First name</span><input name="first" autoComplete="given-name" maxLength={80} /></label>
        <label className="cf-field"><span>Last name</span><input name="last" autoComplete="family-name" maxLength={80} /></label>
      </div>
      <label className="cf-field"><span>Email <i>Required</i></span><input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <label className="cf-field"><span>Organisation <i>Required</i></span><input name="org" required autoComplete="organization" maxLength={120} /></label>
      <label className="cf-field"><span>Website</span><input name="website_url" placeholder="https://" maxLength={300} /></label>
      <div className="cf-grid">
        <div className="cf-field"><span id="cf-cat">What it does</span>
          <Select name="category" options={[...categories, "Other"]} labelledBy="cf-cat" />
        </div>
        <label className="cf-field"><span>Job title</span><input name="role" autoComplete="organization-title" maxLength={120} /></label>
      </div>
      <label className="cf-field"><span>How you would like to collaborate</span><textarea name="message" rows={5} maxLength={5000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      {ask && <Turnstile />}
      <div><button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button></div>
      <p className="af-note" role="status" aria-live="polite">{MSG[state]}</p>
    </form>
  );
}
