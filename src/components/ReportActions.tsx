"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Verdict } from "@/lib/engine/types";
import { myReports } from "./form-model";
import { LeadForm } from "./LeadForm";

const noop = () => () => {};

interface Props {
  reportId: string;
  verdict: Verdict;
  savings: string;
  committedExtra: string;
}

/** The person who made the report can save it. Everyone else is asked to run their own. */
export function ReportActions({ reportId, verdict, savings, committedExtra }: Props) {
  const isOwner = useSyncExternalStore(noop, () => myReports().includes(reportId), () => false);

  if (!isOwner) {
    return (
      <section className="wrap section">
        <div className="offer">
          <div>
            <h2>What would yours say?</h2>
            <p>
              Someone shared this report with you. Describe your own LLM workload in a sentence and get the same breakdown
              in about a minute, free and without a login.
            </p>
          </div>
          <div style={{ alignSelf: "center" }}>
            <Link className="btn btn-main" href="/">
              Check my own bill
            </Link>
          </div>
        </div>
      </section>
    );
  }

  if (verdict === "lean") {
    return (
      <section className="wrap section">
        <div className="offer">
          <div>
            <h2>Want to know when that changes?</h2>
            <p>Providers change prices every few weeks. Leave your email and we&apos;ll write only when a change would cut this bill.</p>
          </div>
          <LeadForm reportId={reportId} kind="price_alert" />
        </div>
      </section>
    );
  }

  if (verdict === "high") {
    return (
      <>
        <section className="wrap section">
          <div className="offer">
            <div>
              <h2>Let Meterline capture the {savings} a month for you</h2>
              <p>
                Meterline&apos;s gateway sends each request to the cheapest model that can handle it, so your team
                doesn&apos;t have to rebuild the routing. Committing to a volume takes a flat 20% off list price as well: about{" "}
                {committedExtra} a month on top of the savings above, which we have left out of every other number here.
              </p>
            </div>
            <LeadForm reportId={reportId} kind="call" />
          </div>
        </section>
        <section className="wrap section">
          <div className="panel" style={{ maxWidth: "44rem" }}>
            <h2 style={{ marginBottom: "1rem" }}>Just want a copy?</h2>
            <LeadForm reportId={reportId} kind="report" />
          </div>
        </section>
      </>
    );
  }

  return (
    <section className="wrap section">
      <div className="offer">
        <div>
          <h2>Keep this report</h2>
          <p>
            We&apos;ll email you the link. If you&apos;d rather not make the changes yourself, Meterline&apos;s committed-use
            pricing would take about {committedExtra} a month more off.
          </p>
        </div>
        <LeadForm reportId={reportId} kind="report" />
      </div>
    </section>
  );
}
