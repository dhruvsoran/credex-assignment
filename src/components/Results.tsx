import { getModel, findModel, priceForAdopters, priceToday } from "@/lib/catalog/pricing";
import { TIER_LABELS } from "@/lib/catalog/tiers";
import type { LineResult, ReportResult } from "@/lib/engine/types";
import { count, inr, lineTitle, modelName, price, usd } from "@/lib/format";
import { LeverChart } from "./LeverChart";
import { Meter } from "./Meter";

function listPrice(modelId: string, isCurrent: boolean, computedAt: string) {
  if (!findModel(modelId)) return "No longer listed";
  const model = getModel(modelId);
  const rates = (isCurrent ? priceToday(model, new Date(computedAt)) : priceForAdopters(model)).standard;
  return `${price(rates.input)} in, ${price(rates.output)} out`;
}

function LineSection({ result, index, computedAt }: { result: LineResult; index: number; computedAt: string }) {
  const { line } = result;
  return (
    <article className="panel line-result">
      <h3>{lineTitle(line, index)}</h3>
      <p className="muted small">
        {modelName(line.modelId)}, {count(line.requestsPerMonth)} requests a month, {count(line.inputTokens)} tokens in
        and {count(line.outputTokens)} out
      </p>
      <p className="costs num">
        <span>Now {usd(result.currentCost)} a month</span>
        <span>After {usd(result.optimisedCost)}</span>
        {result.savings > 0 && <strong className="saving">Saves {usd(result.savings)}</strong>}
      </p>
      <p className="action">{result.action}</p>
      <p className="why">{result.reason}</p>

      {result.options.length > 0 && (
        <div className="table-scroll" tabIndex={0} role="region" aria-label={`Model options for workload ${index + 1}`}>
          <table className="options">
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col">Quality tier</th>
                <th scope="col">Price per 1M tokens</th>
                <th scope="col" className="right">Your monthly cost</th>
                <th scope="col">Trade-off</th>
              </tr>
            </thead>
            <tbody>
              {result.options.map((option) => (
                <tr key={option.modelId}>
                  <td>
                    <strong>{modelName(option.modelId)}</strong>
                    {option.isRecommended && (
                      <>
                        <br />
                        <span className="pick">{option.isCurrent ? "Keep this one" : "Our pick"}</span>
                      </>
                    )}
                  </td>
                  <td data-label="Quality tier">{TIER_LABELS[option.tier]}</td>
                  <td className="num" data-label="Price per 1M tokens">{listPrice(option.modelId, option.isCurrent, computedAt)}</td>
                  <td className="num right" data-label="Your monthly cost">{usd(option.monthlyCost)}</td>
                  <td>{option.tradeOff}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <details>
        <summary>What we assumed</summary>
        <ul className="small">
          <li>Monthly cost for each option includes caching and batch where they help, but not routing.</li>
          <li>Any model you don&apos;t run yet is costed at 1.5x your output tokens, to leave room for longer answers and retries.</li>
          {result.notes.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </details>
    </article>
  );
}

function headline(result: ReportResult) {
  if (result.verdict !== "lean") {
    return (
      <>
        You could save <span className="saving">{usd(result.annualSavings)}</span> a year
      </>
    );
  }
  return "Your setup is already lean";
}

function summary(result: ReportResult) {
  if (result.verdict !== "lean") {
    return `That is ${usd(result.monthlySavings)} a month (about ${inr(result.monthlySavings)}), ${Math.round(result.savingsPct)}% off a ${usd(result.currentMonthly)} monthly bill. It comes from changes we can back with public prices and scores, so test the new model on your own examples before you switch.`;
  }
  if (result.monthlySavings < 0.5) {
    return "We looked for a cheaper model, routing, caching and batch, and found nothing worth changing.";
  }
  return `The most we found is ${usd(result.monthlySavings)} a month (about ${inr(result.monthlySavings)}). Testing the change would likely cost you more than that, so we'd leave it.`;
}

interface Props {
  result: ReportResult;
  headingLevel?: "h1" | "h2";
  /** Share buttons, when the report has a link. */
  share?: React.ReactNode;
}

export function Results({ result, headingLevel: Heading = "h1", share }: Props) {
  return (
    <>
      <section className="wrap result-head" style={Heading === "h2" ? { marginTop: "2rem" } : undefined}>
        <div>
          <Heading>{headline(result)}</Heading>
          <p className="lede">{summary(result)}</p>
          {share}
        </div>
        <Meter
          today={result.currentMonthly}
          after={result.optimisedMonthly}
          caption={
            result.monthlySavings >= 0.5 ? (
              <>
                {usd(result.monthlySavings)} less each month, {usd(result.annualSavings)} over a year (about{" "}
                {inr(result.annualSavings)}), at prices checked {result.pricingVersion}.
              </>
            ) : (
              <>At prices checked {result.pricingVersion}.</>
            )
          }
        />
      </section>

      {result.verdict !== "lean" && (
        <section className="wrap section">
          <h2>Where the savings come from</h2>
          <LeverChart result={result} />
        </section>
      )}

      <section className="wrap section">
        <h2>{result.lines.length > 1 ? "Workload by workload" : "The detail"}</h2>
        <div>
          {result.lines.map((line, i) => (
            <LineSection key={line.line.id} result={line} index={i} computedAt={result.computedAt} />
          ))}
        </div>
      </section>
    </>
  );
}
