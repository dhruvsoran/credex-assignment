"use client";

import { useId, useState } from "react";

export type LeadKind = "report" | "call" | "price_alert";

const BUTTON: Record<LeadKind, string> = {
  report: "Email me this report",
  call: "Ask for a call",
  price_alert: "Tell me when prices drop",
};

const DONE: Record<LeadKind, string> = {
  report: "Your report is saved.",
  call: "Meterline will email you to set up the call.",
  price_alert: "We'll email you when a price change affects this setup.",
};

const ERRORS: Record<string, string> = {
  invalid: "That email address doesn't look right. Check it and try again.",
  rate_limited: "Too many attempts from your network. Try again in an hour.",
};

export function LeadForm({ reportId, kind }: { reportId: string; kind: LeadKind }) {
  const id = useId();
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [done, setDone] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(
      [...new FormData(event.currentTarget)].filter(([, value]) => String(value).trim() !== ""),
    );
    if (!String(fields.email ?? "").includes("@")) {
      setError(ERRORS.invalid);
      return;
    }
    setState("sending");
    setError(null);
    try {
      const reply = await fetch("/api/leads", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...fields, reportId, kind }),
      });
      const body = (await reply.json()) as { error?: string; emailed?: boolean; duplicate?: boolean; emailOff?: boolean };
      if (!reply.ok) {
        setError(ERRORS[body.error ?? ""] ?? "We couldn't save that. Try again in a minute.");
        setState("idle");
        return;
      }
      setDone(
        body.duplicate
          ? "You've already signed up with this address, so there's nothing more to do."
          : `${DONE[kind]} ${body.emailed ? "We've sent you a link to the report." : body.emailOff ? "Email isn't switched on in this demo, so copy the link at the top of this page." : "We couldn't send the email, so copy the link at the top of this page."}`,
      );
      setState("done");
    } catch {
      setError("We couldn't reach the server. Check your connection and try again.");
      setState("idle");
    }
  }

  if (state === "done") {
    return (
      <p className="notice good" role="status" style={{ color: "var(--ink)" }}>
        {done}
      </p>
    );
  }

  return (
    <form className="lead" onSubmit={submit} noValidate>
      <div className="field">
        <label htmlFor={`${id}-email`}>Work email</label>
        <input
          id={`${id}-email`}
          name="email"
          type="email"
          autoComplete="email"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
        />
        {error && (
          <p id={`${id}-error`} className="error" role="alert">
            {error}
          </p>
        )}
      </div>
      <details>
        <summary>Add your company, role and spend (optional)</summary>
        <div className="fields" style={{ marginTop: "0.8rem" }}>
          <div className="field">
            <label htmlFor={`${id}-company`}>Company</label>
            <input id={`${id}-company`} name="company" type="text" maxLength={120} autoComplete="organization" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-role`}>Role</label>
            <input id={`${id}-role`} name="role" type="text" maxLength={120} autoComplete="organization-title" />
          </div>
          <div className="field">
            <label htmlFor={`${id}-band`}>Monthly LLM spend</label>
            <select id={`${id}-band`} name="spendBand" defaultValue="">
              <option value="">Choose one</option>
              <option value="under_1k">Under $1,000</option>
              <option value="1k_10k">$1,000 to $10,000</option>
              <option value="10k_50k">$10,000 to $50,000</option>
              <option value="over_50k">Over $50,000</option>
            </select>
          </div>
        </div>
      </details>
      <div className="trap" aria-hidden="true">
        <label htmlFor={`${id}-website`}>Leave this empty</label>
        <input id={`${id}-website`} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <button type="submit" className="btn btn-main" disabled={state === "sending"}>
        {state === "sending" ? "Sending…" : BUTTON[kind]}
      </button>
    </form>
  );
}
