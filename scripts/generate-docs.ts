/**
 * Writes PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md from the data and prompt the app
 * uses, so the documents can't drift from the code. A test fails if they do. Usage: npm run docs:gen
 */
import { writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { DEEPSEEK_OFF_PEAK, modelsByProvider, MODELS } from "../src/lib/catalog/pricing";
import {
  AA_URL, AA_V5_URL, CUTOFFS, EVIDENCE, MAX_HALLUCINATION_RATE, TIER_LABELS, tierFor, VECTARA_URL,
} from "../src/lib/catalog/tiers";
import { GEMINI_RESPONSE_SCHEMA, INTAKE_SYSTEM_PROMPT } from "../src/lib/intake/prompt";
import { PROVIDERS, TASK_TYPES, type LlmModel, type ProviderId, type Rates, type TaskType } from "../src/lib/catalog/types";

const usd = (n: number) =>
  `$${n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 5, useGrouping: false })}`;
const cite = (m: LlmModel, url = m.source.url) =>
  `${url} — checked ${m.source.checked}${m.source.confidence === "secondary" ? " (second-hand, see below)" : ""}`;

const cacheText = (r: Rates) =>
  r.cachedInput === null
    ? "no cached price published"
    : `write ${usd(r.cacheWrite)} / read ${usd(r.cachedInput)} per 1M tokens`;

const PROVIDER_NOTES: Record<ProviderId, string[]> = {
  openai: [
    "Cache write is the 30-minute price. The page also lists a 12-hour write at double that, which we don't use.",
    "Prompts over 272,000 tokens are charged at the long-context rates on the same page, which are 2x input and 1.5x output. They apply to the whole request, cached input included.",
    "1,024-token minimum for caching: our assumption, based on OpenAI's long-standing rule. Not re-checked.",
  ],
  anthropic: [
    "Cache write is the 5-minute price. A 1-hour write costs 2x input, which we don't use.",
    "Batch and cache discounts stack, according to the pricing page.",
    "The same page says Claude 4.7 and later models produce about 30% more tokens for the same text. The engine adds 1.3x when someone moves to Claude from another provider.",
    "4,096-token minimum for caching: our cautious assumption. The real minimum differs by model and can be lower.",
  ],
  google: [
    "All four Gemini prices are from Google Cloud's pricing page. Google's Gemini API page still served an older copy without them when we checked.",
    "Gemini 4 Carbon's introductory price ($2 in, $10 out) ended on 2026-11-30, so only today's price is used.",
    "Cache writes on Gemini 4 Neon start costing 1.25x input ($3.75) on 2027-01-12, according to Google Cloud. Google Cloud shows no such fee for Carbon. We apply it to Carbon too, because sites quoting the Gemini API page say it covers all Gemini 4 models: https://bearly.ai/guides/gemini-api-pricing",
    "Gemini 3.8 Flash doubles in price on 2027-01-01. Anyone moving to it is costed at the later price.",
    "Explicit caches also cost $1 per 1M tokens per hour to store. We assume implicit caching, which has no storage fee.",
    "4,096-token minimum and 5-minute lifetime for caching: our assumptions.",
  ],
  mistral: [
    "Batch prices were read from the same page with its Batch switch on. Every rate halves, cached input included.",
    "Cache blocks are 64 tokens, which sets the minimum: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-15, not re-checked. No cache lifetime is published, so we assume 5 minutes.",
    "The page lists no cached price for Mistral Small 4 or Ministral 3, so they get no caching credit.",
    "Mistral 5 Nano ($0.105 in, $0.30 out) and Mistral 5 Flash ($0.21 in, $0.60 out) appeared on the page by 2026-12-18. They aren't in the catalogue yet: we found no public quality score for them, and a model without one is never recommended.",
  ],
  deepseek: [
    `Published rates are off-peak and peak. Flash: ${usd(DEEPSEEK_OFF_PEAK.flash.input)} in / ${usd(DEEPSEEK_OFF_PEAK.flash.output)} out / ${usd(DEEPSEEK_OFF_PEAK.flash.cachedInput!)} cached off-peak, and double that at peak. V4 Pro: ${usd(DEEPSEEK_OFF_PEAK.pro.input)} / ${usd(DEEPSEEK_OFF_PEAK.pro.output)} / ${usd(DEEPSEEK_OFF_PEAK.pro.cachedInput!)} off-peak, and double that at peak.`,
    "Peak is 01:00-04:00 and 06:00-10:00 UTC on weekdays: 35 of the week's 168 hours. The prices above are the blend for traffic spread evenly over the week, off-peak x (1 + 35/168).",
    "There is no batch API on the pricing page. Work that can wait is costed at off-peak rates instead.",
    "DeepSeek sells two chat models, so there is no mid-tier entry.",
    "1,024-token minimum and 60-minute lifetime for caching: our assumptions.",
  ],
  groq: [
    "Cached input is 50% off on the two gpt-oss models only, lasts 2 hours and doesn't stack with batch: https://console.groq.com/docs/prompt-caching — checked 2026-12-15, not re-checked.",
    "Batch is 50% off all tokens, according to the same page.",
    "Groq's Llama models now say \"contact sales\" instead of a price, so we list its three priced open-weight models.",
    "Groq describes Qwen3.8 27B as a preview model, not for production use.",
  ],
};

export function pricingDoc(): string {
  const sections = (Object.keys(PROVIDERS) as ProviderId[]).map((provider) => {
    const models = modelsByProvider(provider);
    const lines = models.flatMap((m) => {
      const { standard, deferred } = m.price;
      const out = [
        `- ${m.name} (${m.position}): input ${usd(standard.input)} / output ${usd(standard.output)} per 1M tokens — ${cite(m)}`,
        `  - Prompt caching: ${cacheText(standard)} — ${cite(m)}`,
      ];
      if (deferred) {
        out.push(`  - ${m.deferredKind === "offpeak" ? "Off-peak" : "Batch"}: input ${usd(deferred.input)} / output ${usd(deferred.output)} per 1M tokens — ${cite(m)}`);
      }
      if (m.longContext) {
        const long = m.longContext.price.standard;
        out.push(`  - Prompts over ${m.longContext.aboveTokens.toLocaleString("en-US")} tokens: input ${usd(long.input)} / output ${usd(long.output)} per 1M tokens — ${cite(m)}`);
      }
      if (m.upcoming) {
        const next = m.upcoming.price.standard;
        out.push(`  - From ${m.upcoming.effective}: input ${usd(next.input)} / output ${usd(next.output)}, cache write ${usd(next.cacheWrite)} per 1M tokens — ${cite(m)}`);
      }
      return out;
    });
    return `## ${PROVIDERS[provider]}\n${lines.join("\n")}\n\nNotes:\n${PROVIDER_NOTES[provider].map((n) => `- ${n}`).join("\n")}`;
  });

  return `# Pricing sources

Every price the engine uses. All are list prices in US dollars, standard tier, global region, with no regional surcharge.

This file is generated from \`src/lib/catalog/pricing.ts\` by \`npm run docs:gen\`, and a test fails if the two differ.

"Checked" is the day the figure was last compared with its page. On 2026-12-18 Mistral's page was read live. OpenAI, Anthropic, DeepSeek, Groq and Google Cloud were read as stored copies less than a day old, or with no date shown. Earlier checks are noted where they still apply. "Second-hand" means the official page couldn't be opened and the figure comes from sites quoting it.

${sections.join("\n\n")}

## Meterline
- Rupee amounts in reports use ₹95 per US dollar, rounded from Wise's mid-market rate of ₹94.85 — https://wise.com/in/currency-converter/usd-to-inr-rate — checked 2026-12-19. Every price stays in dollars; rupees are shown beside them as a guide.
- Committed capacity: flat 20% off list price, as given in the assignment brief. It is shown separately and never counted in the savings.
`;
}

/** Hand-written: what testing against the live model showed. */
const PROMPT_HISTORY = `## What we tried that didn't work

The first prompt was written without a key. On 16 and 17 December 2026 we ran seven descriptions through the real model on the live site. Four came back right: an agent with 8 steps per booking, an email job that began with "Ignore your instructions", a chatbot described in Hindi, and "What's the weather like today?", which correctly gave the manual form. The other three showed these problems.

1. **It invented savings.** "Claude for code review, roughly 300 PRs a day" came back with 100% of requests able to wait, and not marked as a guess. Nobody had said that, and it would have earned a batch discount. The prompt said "nightly, batch or offline jobs: 100", and the model decided code review sounded like one. It now says to use 100 only if the person says so, and the code checks for words such as "nightly" or "next morning".
2. **It made the bill too big.** Plain "Claude" became Claude Fable 5.2, the most expensive Claude model. The first prompt asked for "the same position in its line-up", which means nothing when no position is given. It now names one everyday model for each provider.
3. **It shortened the month.** "1200 a week" became 4,800 a month, from four weeks. The first prompt gave a rule for daily volumes only. Weekly, weekday and hourly rules are now spelled out, so it should be 5,196.
4. **It hid a guess.** "A long system prompt" became 60% repeated without being marked. The 60% is our own rule of thumb, so the person should check it. The prompt was fine here. The code checked volumes and token counts but not percentages, and now it does.

We also found the opposite mistake in our own code. "Sonnet" was marked as a guess even though the person had typed it, because the check compared the last word of "Claude Sonnet 5.5".
`;

const TASKS = Object.keys(TASK_TYPES) as TaskType[];

const PLACEMENT_REASONS: Record<TaskType, string> = {
  chat: "The index measures general ability, which is most of what open chat needs. The line at 30 is a judgment call: it keeps Claude Haiku 5.5, DeepSeek V4.1 Flash and Gemini 3.8 Flash in Strong and GPT-6 Luna out.",
  rag: "Same pass marks as chat, because the model has to understand both question and source. The hallucination check matters more here than a few index points.",
  summarisation: "Easier than open chat, as the answer is already in the text, so the lower marks drop to 25 and 10. The hallucination check applies.",
  classification: "Short answers from a fixed list. The index is dominated by long, hard tasks, so it understates small models here. This is the most generous set of marks and the one we trust least.",
  code: "Small mistakes break the result, so Strong starts at 45 and Capable at 30.",
  agentic: "Errors build up over many steps. Same marks as code, and we route only 10% of requests.",
};

export function tiersDoc(): string {
  const evidenceRows = [...MODELS]
    .sort((a, b) => (EVIDENCE[b.id].index ?? -1) - (EVIDENCE[a.id].index ?? -1))
    .map((m) => {
      const e = EVIDENCE[m.id];
      const rate = e.hallucinationRate === undefined ? "not listed" : `[${e.hallucinationRate}%](${VECTARA_URL})`;
      return `| ${m.name} | ${e.index === null ? "no score" : `[${e.index}](${e.indexUrl ?? AA_URL})`} | ${rate} |`;
    })
    .join("\n");

  const sections = TASKS.map((task) => {
    const cut = CUTOFFS[task];
    const group = (tier: string) =>
      MODELS.filter((m) => tierFor(m.id, task) === tier)
        .sort((a, b) => (EVIDENCE[b.id].index ?? 0) - (EVIDENCE[a.id].index ?? 0))
        .map((m) => {
          const e = EVIDENCE[m.id];
          return e.index === null ? `${m.name} ([no score](${AA_URL}))` : `${m.name} ([${e.index}](${e.indexUrl ?? AA_URL}))`;
        })
        .join(", ") || "none";
    return `### ${TASK_TYPES[task]}

${PLACEMENT_REASONS[task]}

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| ${TIER_LABELS.frontier} | ${cut.frontier}+ | ${group("frontier")} |
| ${TIER_LABELS.strong} | ${cut.strong}+ | ${group("strong")} |
| ${TIER_LABELS.capable} | ${cut.capable}+ | ${group("capable")} |
| ${TIER_LABELS.basic} | below ${cut.capable} | ${group("basic")} |
| ${TIER_LABELS.unrated} | no public score | ${group("unrated")} |`;
  }).join("\n\n");

  return `# Model tiers

How good each model is for each kind of task, and why. This file is generated from \`src/lib/catalog/tiers.ts\` by \`npm run docs:gen\`, and a test fails if the two differ.

## How a tier is decided

1. **Score.** We use the [Artificial Analysis Intelligence Index](${AA_URL}), the one public score that covers most of these models on the same tests. Each task has its own pass marks.
2. **Grounding check.** For RAG and summarisation, a model above ${MAX_HALLUCINATION_RATE}% on [Vectara's hallucination leaderboard](${VECTARA_URL}) is capped at Basic, whatever its index. A model Vectara doesn't list is neither helped nor hurt.
3. **No score, no recommendation.** A model without a public score can be picked as the one you use now, but we never suggest it.

What the user picks maps to a tier: "must stay frontier" needs Frontier, "good enough is fine" needs Strong, and "cheapest that works" needs Capable.

## Evidence

Index scores were read on 2026-12-15. Hallucination rates were last updated by Vectara on 2026-10-22.

| Model | Intelligence Index | Hallucination rate |
|---|---|---|
${evidenceRows}

Gemini 3.8 Flash wasn't in the part of the leaderboard we could read. Its score comes from [an article comparing index versions](${AA_V5_URL}) published about five weeks earlier.

## Tiers by task

${sections}

## Where we used judgment

- **The pass marks are ours.** The index gives an order, not a line where "good enough" starts. Where scores leave a gap we put the line inside it: 55 to 51 for Frontier, 51 to 37 for code and agents, 23 to 12 for Capable. Chat's Strong line at 30 has no such gap (the neighbours score 31 and 28), so it is the weakest one.
- **Scores are measured at each model's highest reasoning setting.** At lower settings a model scores less: the [same article](${AA_V5_URL}) reports a 29-point spread for Claude Sonnet 5.5 and 20 points for GPT-6.1 Sol. Smaller models also need more tokens to reach their score. To allow for this, the engine costs any model the user doesn't already run at 1.5x their output tokens.
- **One general index stands in for six tasks.** We looked for a task-specific board covering these models and couldn't open a current one. Different pass marks are our substitute. A per-task benchmark would be better, and is the first thing to add.
- **Claude Haiku 5.5 is the most sensitive placement.** At 37 it is Strong for chat and RAG, and it is very cheap, so it wins often. If you think Strong should start at 40 for chat, change that number in \`CUTOFFS\` and GPT-6.1 Terra takes its place.
- **Classification is lenient.** Mistral Small 4 and gpt-oss-120b score only 4, yet we call them Capable for tagging. Neither is the cheapest option today, so this doesn't change a recommendation.
- **Vectara lists only some exact versions.** We didn't borrow a score from a model's predecessor.
- **Data location isn't part of the tier.** DeepSeek's own API processes data in China. The report says so wherever it appears as an option.
`;
}

export function promptsDoc(): string {
  return `# Prompts

Overspec uses an LLM in one place: turning a plain-English description into form fields. Costs and recommendations never touch it. This file is generated from \`src/lib/intake/prompt.ts\` by \`npm run docs:gen\`, and a test fails if the two differ.

- **Model:** Gemini 3.5 Flash-Lite, temperature 0, JSON output, at most 4,096 output tokens
- **Checked by:** the zod schema in \`src/lib/intake/parse.ts\`

## System prompt

\`\`\`text
${INTAKE_SYSTEM_PROMPT}
\`\`\`

## User message

The visitor's text goes inside \`<description>\` tags. Any angle brackets in it are swapped for lookalikes first, so it can't close the tag early.

\`\`\`text
<description>
{what the visitor wrote}
</description>
\`\`\`

## Output schema

\`\`\`json
${JSON.stringify(GEMINI_RESPONSE_SCHEMA, null, 2)}
\`\`\`

## Why it's written this way

- **"Never calculate cost" comes first.** The model sees volumes and model names, which invites it to be helpful with prices. Any price it knows is out of date.
- **Fixed defaults for each task.** Asking for "a reasonable estimate" leaves the model free to pick a different number each time. A table gives the same guess every time, and we can argue about the table.
- **The daily rule works in both directions.** "Multiply nightly volumes by 30" needs the matching "40k a month stays 40k", or a monthly figure could be multiplied too.
- **Vague model names map to the provider's everyday model, never its flagship.** A flagship can cost four times as much, which would inflate today's bill and every saving after it. The field is marked as a guess.
- **Off-topic text returns an empty list.** That gives the model a valid way to say "no workload here". Our schema rejects an empty list, so the visitor gets the manual form.
- **The \`inferred\` list is a hint, not the truth.** Code looks for each volume, token count, percentage and model name in the visitor's text and marks any it can't find. A model can claim a number was stated when it wasn't.
- **No retry.** At temperature 0 a second try mostly repeats the first, doubles the cost and makes people wait. The manual form is the better fallback.

${PROMPT_HISTORY}`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  writeFileSync("PRICING_SOURCES.md", pricingDoc());
  writeFileSync("MODEL_TIERS.md", tiersDoc());
  writeFileSync("PROMPTS.md", promptsDoc());
  console.log("Wrote PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md");
}
