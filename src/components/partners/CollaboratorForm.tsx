"use client";

import { useState } from "react";

type State = "idle" | "sending" | "done" | "invalid" | "unavailable";
const MSG: Record<State, string> = {
  idle: "Only our team reads this, and it is never used for marketing.",
  sending: "",
  done: "Thank you. We have your details and a member of our team will reply by email.",
  invalid: "Please complete every required field with a valid email address.",
  unavailable: "Applications are not available right now. Please write to us through the contact page.",
};

export function CollaboratorForm({ categories }: { categories: string[] }) {
  const [state, setState] = useState<State>("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const d = Object.fromEntries(new FormData(form).entries());
    setState("sending");
    try {
      const res = await fetch("/api/partners/apply", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) });
      if (res.ok) { setState("done"); form.reset(); } else setState(res.status === 400 ? "invalid" : "unavailable");
    } catch { setState("unavailable"); }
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
        <label className="cf-field"><span>What it does</span>
          <select name="category" defaultValue={categories[0] ?? "Other"}>
            {[...categories, "Other"].map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="cf-field"><span>Job title</span><input name="role" autoComplete="organization-title" maxLength={120} /></label>
      </div>
      <label className="cf-field"><span>How you would like to collaborate</span><textarea name="message" rows={5} maxLength={5000} /></label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      <div><button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send"}</button></div>
      <p className="af-note" role="status" aria-live="polite">{MSG[state]}</p>
    </form>
  );
}
