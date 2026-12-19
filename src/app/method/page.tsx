import type { Metadata } from "next";
import { MODELS, PRICING_VERSION } from "@/lib/catalog/pricing";
import { AA_URL, EVIDENCE, TIER_LABELS, tierFor, VECTARA_URL } from "@/lib/catalog/tiers";
import { PROVIDERS, TASK_TYPES, type TaskType } from "@/lib/catalog/types";
import { price } from "@/lib/format";

export const metadata: Metadata = {
  title: "Prices and method",
  description: "Every model price, quality score and assumption Overspec uses, with sources.",
};

const TASKS = Object.keys(TASK_TYPES) as TaskType[];

export default function MethodPage() {
  return (
    <div className="wrap" style={{ paddingTop: "2rem" }}>
      <h1>Prices and method</h1>
      <p className="prose" style={{ marginTop: "1rem" }}>
        Prices are US dollars per 1 million tokens at list rates, checked {PRICING_VERSION}.
      </p>

      <section className="section">
        <h2>Prices</h2>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Model prices">
          <table className="num">
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col" className="right">Input</th>
                <th scope="col" className="right">Output</th>
                <th scope="col" className="right">Cached input</th>
                <th scope="col" className="right">Can-wait input</th>
                <th scope="col" className="right">Can-wait output</th>
                <th scope="col">Source</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => {
                const { standard, deferred } = m.price;
                return (
                  <tr key={m.id}>
                    <td>
                      <strong>{m.name}</strong>
                      <br />
                      <span className="muted small">{PROVIDERS[m.provider]}</span>
                    </td>
                    <td className="right">{price(standard.input)}</td>
                    <td className="right">{price(standard.output)}</td>
                    <td className="right">{standard.cachedInput === null ? "None" : price(standard.cachedInput)}</td>
                    <td className="right">{deferred ? price(deferred.input) : "None"}</td>
                    <td className="right">{deferred ? price(deferred.output) : "None"}</td>
                    <td>
                      <a href={m.source.url}>
                        Official page<span className="visually-hidden"> for {m.name}</span>
                      </a>
                      {m.source.confidence === "secondary" && <span className="small"> (read second-hand)</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="small muted" style={{ marginTop: "0.9rem", maxWidth: "46rem" }}>
          “Can wait” means a batch API, or off-peak hours on DeepSeek. DeepSeek&apos;s everyday price blends peak and off-peak
          hours. Announced increases apply to any model you would be moving to.
        </p>
      </section>

      <section className="section">
        <h2>Quality tiers</h2>
        <p className="prose">
          Tiers come from the <a href={AA_URL}>Artificial Analysis Intelligence Index</a>, with a different pass mark for each
          task. For summaries and document Q&amp;A we also check <a href={VECTARA_URL}>Vectara&apos;s hallucination rates</a>.
          Models with no public score are never recommended.
        </p>
        <div className="table-scroll" tabIndex={0} role="region" aria-label="Quality tiers by task">
          <table>
            <thead>
              <tr>
                <th scope="col">Model</th>
                <th scope="col" className="right">Index</th>
                {TASKS.map((t) => (
                  <th scope="col" key={t}>{TASK_TYPES[t]}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id}>
                  <td><strong>{m.name}</strong></td>
                  <td className="right num">{EVIDENCE[m.id].index ?? "None"}</td>
                  {TASKS.map((t) => (
                    <td key={t}>{TIER_LABELS[tierFor(m.id, t)]}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="section">
        <h2>Assumptions that move the numbers</h2>
        <div className="prose">
          <ul>
            <li>A model you don&apos;t run yet is costed at 1.5 times your output tokens, for longer answers and retries.</li>
            <li>Moving to Claude from another provider is costed at 1.3 times your tokens, because its tokenizer produces more of them.</li>
            <li>Easy requests we would route to a smaller model: 10% for agents, 20% for code, 30% for chat, summaries and Q&amp;A, 40% for classification.</li>
            <li>Cache hits depend on your traffic and how long each provider keeps a cache, and never exceed 95%.</li>
            <li>Batch traffic gets a 30% cache hit rate, because batch jobs run in parallel.</li>
            <li>We don&apos;t suggest a new model unless it saves at least $20 a month and 10% of that workload.</li>
            <li>Rupee amounts use ₹95 to the dollar, rounded from Wise&apos;s mid-market rate on 19 December 2026. Providers bill in dollars, so treat them as a guide.</li>
            <li>Meterline&apos;s 20% discount is shown separately and never counted in your savings.</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
