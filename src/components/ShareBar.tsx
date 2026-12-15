"use client";

import { useState } from "react";

export function ShareBar({ url, text }: { url: string; text: string }) {
  const [copied, setCopied] = useState<"idle" | "done" | "failed">("idle");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied("done");
    } catch {
      setCopied("failed");
    }
  }
  const query = (params: Record<string, string>) => new URLSearchParams(params).toString();
  return (
    <div className="share">
      <div className="row">
        <button type="button" className="btn btn-main" onClick={copy}>
          {copied === "done" ? "Link copied" : "Copy link"}
        </button>
        <a href={`https://x.com/intent/post?${query({ text, url })}`} target="_blank" rel="noreferrer">
          Post on X
        </a>
        <a href={`https://www.linkedin.com/sharing/share-offsite/?${query({ url })}`} target="_blank" rel="noreferrer">
          Share on LinkedIn
        </a>
      </div>
      <p className="small muted" style={{ marginTop: "0.6rem" }} aria-live="polite">
        {copied === "failed"
          ? `Copy this link: ${url}`
          : "Anyone with the link sees models, volumes and savings. Never your name, email or workload names."}
      </p>
    </div>
  );
}
