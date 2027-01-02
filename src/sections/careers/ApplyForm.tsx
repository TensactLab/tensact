"use client";

import { useState } from "react";
import { Turnstile, turnstileToken } from "@/components/ui/Turnstile";

type State = "idle" | "sending" | "done" | "invalid" | "too_large" | "not_pdf" | "check" | "unavailable";
const SOURCES = ["LinkedIn", "X", "Someone I know", "The Tensact Labs site", "GitHub", "Other"];
const MAX_MB = 4;

const MESSAGES: Record<State, string> = {
  idle: "",
  sending: "",
  done: "Thank you. Your application was sent and we will be in touch.",
  invalid: "Please complete every required field. Your message needs at least 20 characters.",
  too_large: `Your CV is larger than ${MAX_MB} MB. Please send a smaller PDF.`,
  not_pdf: "Your CV must be a PDF file.",
  check: "Confirm you are human below and it will go through automatically.",
  unavailable: "Applications are not available right now. Please email us instead.",
};

export function ApplyForm({ role, note, email }: { role: string; note: string; email: string }) {
  const [state, setState] = useState<State>("idle");
  const [ask, setAsk] = useState(false); // the security check appears only after the visitor presses send
  const [file, setFile] = useState("");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const cv = data.get("cv");
    if (cv instanceof File && cv.size > MAX_MB * 1024 * 1024) { setState("too_large"); return; }
    if (!turnstileToken(form)) { setAsk(true); setState("check"); return; }
    setState("sending");
    try {
      const res = await fetch("/api/apply", { method: "POST", body: data });
      if (res.ok) { setState("done"); form.reset(); setFile(""); }
      else setState(res.status === 400 ? "invalid" : res.status === 413 ? "too_large" : res.status === 415 ? "not_pdf" : res.status === 403 ? "check" : "unavailable");
    } catch { setState("unavailable"); } finally { setAsk(false); }
  }
  return (
    <form className="af" onSubmit={submit} noValidate>
      <input type="hidden" name="role" value={role} />
      <label className="cf-field"><span>Full name <i>Required</i></span><input name="name" required autoComplete="name" maxLength={120} /></label>
      <label className="cf-field"><span>Email <i>Required</i></span><input name="email" type="email" required autoComplete="email" maxLength={254} /></label>
      <div className="cf-grid">
        <label className="cf-field"><span>City <i>Required</i></span><input name="city" required autoComplete="address-level2" maxLength={80} /></label>
        <label className="cf-field"><span>Country <i>Required</i></span><input name="country" required autoComplete="country-name" maxLength={80} /></label>
      </div>
      <div className="cf-grid">
        <label className="cf-field"><span>LinkedIn profile <i>Required</i></span><input name="linkedin" required placeholder="linkedin.com/in/…" maxLength={300} /></label>
        <label className="cf-field"><span>X profile</span><input name="x" placeholder="@name" maxLength={120} /></label>
      </div>
      <div className="cf-field">
        <span>CV <i>Required</i></span>
        <label className="af-file">
          <b>Choose a file</b>
          <em>{file || `or drop it here. A PDF, up to ${MAX_MB} MB.`}</em>
          <input name="cv" type="file" accept="application/pdf,.pdf" required onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
        </label>
      </div>
      <label className="cf-field"><span>Tell us about your interest in working at Tensact Labs and your experience <i>Required</i></span><textarea name="message" rows={7} required minLength={20} maxLength={5000} /></label>
      <fieldset className="cf-field af-source">
        <legend>How did you learn about the role? <i>Required</i></legend>
        <div>
          {SOURCES.map((s, i) => (
            <label key={s}><input type="radio" name="source" value={s} required={i === 0} /><span>{s}</span></label>
          ))}
        </div>
      </fieldset>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hp" />
      {ask && <Turnstile />}
      <div>
        <button className="btn" type="submit" disabled={state === "sending"}>{state === "sending" ? "Sending…" : "Send application"}</button>
      </div>
      <p className="af-note" role="status" aria-live="polite">{MESSAGES[state] || note}{state === "unavailable" && <> <a href={`mailto:${email}?subject=${encodeURIComponent(`Application: ${role}`)}`}>{email}</a></>}</p>
    </form>
  );
}
