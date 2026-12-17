import { LEVERS, type Lever, type ReportResult } from "@/lib/engine/types";
import { usd } from "@/lib/format";

export const LEVER_NAMES: Record<Lever, string> = {
  downgrade: "Cheaper model",
  routing: "Routing easy requests",
  caching: "Prompt caching",
  batch: "Batch or off-peak",
};

/** A waterfall: each cut starts where the last one stopped, so the bars can't overlap. */
export function LeverChart({ result }: { result: ReportResult }) {
  const total = result.currentMonthly || 1;
  const width = (value: number) => `${(Math.max(0, value) / total) * 100}%`;
  const standalone = (lever: Lever) => result.lines.reduce((sum, line) => sum + line.standalone[lever], 0);
  const naiveTotal = LEVERS.reduce((sum, lever) => sum + standalone(lever), 0);
  const offsets = LEVERS.map((_, i) =>
    LEVERS.slice(0, i + 1).reduce((left, lever) => left - result.levers[lever], result.currentMonthly),
  );

  return (
    <>
      <div className="levers">
        <div className="lever">
          <span>Today</span>
          <span className="amount num">{usd(result.currentMonthly)}</span>
          <span className="track" aria-hidden="true">
            <span className="bar total" style={{ left: 0, width: "100%" }} />
          </span>
        </div>
        {LEVERS.map((lever, i) => (
          <div className="lever" key={lever}>
            <span>{LEVER_NAMES[lever]}</span>
            <span className="amount num">
              {result.levers[lever] > 0 ? `−${usd(result.levers[lever])}` : "No change"}
            </span>
            <span className="track" aria-hidden="true">
              {result.levers[lever] > 0 && (
                <span className="bar" style={{ left: width(offsets[i]), width: width(result.levers[lever]) }} />
              )}
            </span>
          </div>
        ))}
        <div className="lever">
          <span>After the changes</span>
          <span className="amount num">{usd(result.optimisedMonthly)}</span>
          <span className="track" aria-hidden="true">
            <span className="bar total" style={{ left: 0, width: width(result.optimisedMonthly) }} />
          </span>
        </div>
      </div>
      {naiveTotal > result.monthlySavings * 1.02 && (
        <p className="muted" style={{ marginTop: "1.2rem", maxWidth: "44rem" }}>
          Added up separately, these four would claim {usd(naiveTotal)} a month. They overlap: once you move to a cheaper
          model, the others have less left to save. So we apply them in this order, each on the bill the last one left.
        </p>
      )}
      {result.levers.downgrade > 0 && result.savingsWithoutSwitching >= 5 && (
        <p style={{ marginTop: "0.8rem", maxWidth: "44rem" }}>
          <strong>Not ready to switch models?</strong> Caching and batch on the models you use today would still save{" "}
          {usd(result.savingsWithoutSwitching)} a month, with no change in quality.
        </p>
      )}
    </>
  );
}
