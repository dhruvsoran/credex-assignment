import Link from "next/link";
import { Meter } from "@/components/Meter";
import { Optimiser } from "@/components/Optimiser";
import { analyseWorkload } from "@/lib/engine/recommend";
import { EXAMPLE_WORKLOAD } from "@/lib/example";
import { count, modelName } from "@/lib/format";

const FAQ = [
  {
    q: "Is my data stored?",
    a: "Your workload numbers and the report are stored so the link works. Your description isn't: it goes to Google's Gemini to be read, and we don't keep it. If you leave your email, it's stored apart from the report and never shown on it.",
  },
  {
    q: "How accurate is this?",
    a: "The arithmetic is exact for the numbers you enter, at published list prices. The estimates are the token counts you guess, the share of easy requests, and how often a cache gets hit. Every assumption is listed in your report.",
  },
  {
    q: "Will a cheaper model be good enough for my product?",
    a: "Public scores narrow the list, but they can't tell you that. Run 50 to 100 of your real requests through the suggested model and compare before you switch.",
  },
  {
    q: "Does AI decide what you recommend?",
    a: "No. AI only reads your description and fills in the form, and you check it first. Costs and recommendations come from fixed code, so the same inputs always give the same answer.",
  },
  {
    q: "What does Meterline get out of it?",
    a: "Meterline sells discounted, committed LLM capacity. If your savings are large, we offer a call. If your setup is already lean, the report says so.",
  },
];

export default function Home() {
  const example = analyseWorkload([EXAMPLE_WORKLOAD]);
  return (
    <>
      <Optimiser
        meter={
          <Meter
            today={example.currentMonthly}
            after={example.optimisedMonthly}
            caption={
              <>
                Example: a support assistant on {modelName(EXAMPLE_WORKLOAD.modelId)} with{" "}
                {count(EXAMPLE_WORKLOAD.requestsPerMonth)} requests a month that must stay frontier. {example.lines[0].action}.
              </>
            }
          />
        }
      />

      <section className="wrap section split">
        <h2>How we work it out</h2>
        <div className="prose">
          <p>Savings overlap, so order matters. Each step below works on the bill the step before it left behind.</p>
          <ol className="steps">
            <li>
              <div>
                <h3>Pick the model</h3>
                <p>The cheapest one whose public scores meet the quality you asked for, for that kind of task.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Route the easy requests</h3>
                <p>A cautious 10% to 40%, depending on the task, goes to a smaller model. Never if you need frontier quality.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Cache what repeats</h3>
                <p>Using the new model&apos;s cache prices, and only if you send enough traffic to keep the cache warm.</p>
              </div>
            </li>
            <li>
              <div>
                <h3>Batch what can wait</h3>
                <p>Half price for most providers, unless losing cache hits would cost you more.</p>
              </div>
            </li>
          </ol>
          <p style={{ marginTop: "1.5rem" }}>
            <Link href="/method">See every price, score and assumption</Link>
          </p>
        </div>
      </section>

      <section className="wrap section split">
        <h2>Questions</h2>
        <dl className="faq">
          {FAQ.map(({ q, a }) => (
            <div key={q}>
              <dt>{q}</dt>
              <dd>{a}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}
