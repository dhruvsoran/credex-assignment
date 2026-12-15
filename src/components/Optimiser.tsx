"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { ReportResult } from "@/lib/engine/types";
import { INTAKE_FAILURE_MESSAGES, type IntakeResponse } from "@/lib/intake/types";
import { LIMITS } from "@/lib/limits";
import {
  blankLine,
  fromDraft,
  isValid,
  loadDraft,
  rememberReport,
  saveDraft,
  toWorkload,
  type FormLine,
} from "./form-model";
import { LineEditor } from "./LineEditor";
import { Results } from "./Results";

const EXAMPLE =
  "We run a support bot on GPT-6.3 Astra, about 40k chats a month with a long system prompt, and a nightly job on the same model that tags 20k tickets.";

const FIRST_LINE = [blankLine("w1")];

type Message = { tone: "good" | "problem"; text: string } | null;

/** The whole input flow: describe it, check the fields, get the report. */
export function Optimiser({ meter }: { meter: React.ReactNode }) {
  const router = useRouter();
  const [description, setDescription] = useState("");
  const [lines, setLines] = useState<FormLine[]>(FIRST_LINE);
  const [loaded, setLoaded] = useState(false);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showErrors, setShowErrors] = useState(false);
  const [message, setMessage] = useState<Message>(null);
  const [localResult, setLocalResult] = useState<ReportResult | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const results = useRef<HTMLDivElement>(null);

  // The server renders an empty form, so the saved draft can only be read after the first paint.
  useEffect(() => {
    const draft = loadDraft();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoaded(true);
    if (!draft) return;
    setDescription(draft.description);
    setLines(draft.lines);
  }, []);

  useEffect(() => {
    if (loaded) saveDraft({ description, lines });
  }, [loaded, description, lines]);

  useEffect(() => {
    if (localResult) results.current?.scrollIntoView();
  }, [localResult]);

  function goToForm() {
    form.current?.scrollIntoView();
    form.current?.focus({ preventScroll: true });
  }

  async function readDescription() {
    if (description.trim().length < 10) {
      setMessage({ tone: "problem", text: "Write a sentence or two first: what the job does, which model, and how often it runs." });
      return;
    }
    setReading(true);
    setMessage(null);
    let response: IntakeResponse;
    try {
      const reply = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      response = (await reply.json()) as IntakeResponse;
    } catch {
      response = { ok: false, reason: "unavailable" };
    }
    setReading(false);
    if (response.ok) {
      setLines(response.lines.map(fromDraft));
      setShowErrors(false);
      const guesses = response.lines.reduce((n, line) => n + line.inferred.length, 0);
      setMessage({
        tone: "good",
        text:
          guesses > 0
            ? `Check these before we work anything out. We guessed ${guesses} ${guesses === 1 ? "field" : "fields"}, each marked "Our guess".`
            : "Check these before we work anything out.",
      });
    } else {
      setMessage({ tone: "problem", text: INTAKE_FAILURE_MESSAGES[response.reason] });
    }
    goToForm();
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!lines.every(isValid)) {
      setShowErrors(true);
      requestAnimationFrame(() => form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return;
    }
    setSaving(true);
    const workload = lines.map(toWorkload);
    try {
      const reply = await fetch("/api/reports", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: workload }),
      });
      if (!reply.ok) throw new Error(String(reply.status));
      const { id } = (await reply.json()) as { id: string };
      rememberReport(id);
      router.push(`/r/${id}`);
    } catch {
      // Storage is down or the limit is reached. The maths doesn't need a server, so show it here.
      const { analyseWorkload } = await import("@/lib/engine/recommend");
      setLocalResult(analyseWorkload(workload));
      setSaving(false);
    }
  }

  return (
    <>
      <section className="wrap hero">
        <div>
          <h1>Stop paying frontier prices to tag tickets</h1>
          <p className="lede">
            Describe your LLM workload. See what it costs, which cheaper models fit, and where caching or batch would
            cut the bill. No login.
          </p>
          <div className="intake">
            <label htmlFor="description">What do you use LLMs for?</label>
            <textarea
              id="description"
              value={description}
              maxLength={LIMITS.descriptionChars}
              placeholder={EXAMPLE}
              aria-describedby="description-help"
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="row">
              <button type="button" className="btn btn-main" onClick={readDescription} disabled={reading}>
                {reading ? "Reading it…" : "Fill in the form for me"}
              </button>
              <button type="button" className="btn-text" onClick={() => setDescription(EXAMPLE)}>
                Use the example
              </button>
              <button type="button" className="btn-text" onClick={goToForm}>
                I&apos;ll fill it in myself
              </button>
            </div>
            <p id="description-help" className="hint small muted" style={{ marginTop: "0.6rem" }}>
              Google&apos;s Gemini reads this text. We don&apos;t store it, but leave out anything confidential.
            </p>
          </div>
        </div>
        {meter}
      </section>

      <section className="wrap section">
        <form ref={form} tabIndex={-1} onSubmit={submit} noValidate aria-labelledby="workload-heading">
          <h2 id="workload-heading">Your workload</h2>
          <div aria-live="polite">
            {message && <p className={`notice ${message.tone}`}>{message.text}</p>}
          </div>
          <div style={{ marginTop: "1.2rem" }}>
            {lines.map((line, i) => (
              <LineEditor
                key={line.id}
                line={line}
                index={i}
                canRemove={lines.length > 1}
                showErrors={showErrors}
                onChange={(next) => setLines(lines.map((l) => (l.id === line.id ? next : l)))}
                onRemove={() => setLines(lines.filter((l) => l.id !== line.id))}
              />
            ))}
          </div>
          <div className="row form-end">
            <button type="submit" className="btn btn-main" disabled={saving}>
              {saving ? "Working it out…" : "Show my savings"}
            </button>
            {lines.length < LIMITS.maxLines && (
              <button
                type="button"
                className="btn"
                onClick={() => setLines([...lines, blankLine(`w${Date.now().toString(36)}`)])}
              >
                Add another workload
              </button>
            )}
          </div>
        </form>
      </section>

      {localResult && (
        <div ref={results}>
          <div className="wrap">
            <p className="notice problem" role="status">
              We couldn&apos;t create a shareable link just now, so this report exists only on this page.
            </p>
          </div>
          <Results result={localResult} headingLevel="h2" />
        </div>
      )}
    </>
  );
}
