import { findModel, getModel, MODELS, PRICING_VERSION } from "../catalog/pricing";
import { EVIDENCE, meets, REQUIRED_TIER, TIER_LABELS, tierFor, type Tier } from "../catalog/tiers";
import { PROVIDERS, QUALITY_LEVELS, TASK_PHRASES, type ProviderId } from "../catalog/types";
import {
  COMMITTED_DISCOUNT,
  EASY_SHARE,
  HIGH_SAVINGS_USD,
  LEAN_SAVINGS_SHARE,
  LEAN_SAVINGS_USD,
  MIN_SAVING,
  TIE,
} from "./constants";
import { planCost, tokenFactor, type Plan } from "./cost";
import {
  LEVERS,
  type LeverSavings,
  type LineResult,
  type ModelOption,
  type ReportResult,
  type Verdict,
  type WorkloadLine,
} from "./types";

const worthIt = (saving: number, base: number, min: { usd: number; share: number }) =>
  saving >= min.usd && saving >= base * min.share;

/** Turns on caching, then batch, wherever each saves enough to be worth doing. */
function tune(line: WorkloadLine, plan: Plan, now: Date): Plan {
  let tuned = plan;
  for (const [lever, flag] of [["caching", "useCaching"], ["batch", "useBatch"]] as const) {
    if (tuned[flag]) continue;
    const cost = planCost(line, tuned, now);
    const next = { ...tuned, [flag]: true };
    if (worthIt(cost - planCost(line, next, now), cost, MIN_SAVING[lever])) tuned = next;
  }
  return tuned;
}

const tunedCost = (line: WorkloadLine, plan: Plan, now: Date) => planCost(line, tune(line, plan, now), now);

interface Candidate {
  modelId: string;
  /** Cost with the caching/batch habits the user has today. */
  asIs: number;
  /** Cost once caching and batch are on where they pay. Models are ranked on this. */
  tuned: number;
}

function rankCandidates(line: WorkloadLine, required: Tier, now: Date): Candidate[] {
  const base: Omit<Plan, "modelId"> = {
    routing: null,
    useCaching: line.alreadyCaching,
    useBatch: line.alreadyBatching,
  };
  return MODELS.filter((m) => meets(tierFor(m.id, line.taskType), required))
    .map((m) => ({
      modelId: m.id,
      asIs: planCost(line, { ...base, modelId: m.id }, now),
      tuned: tunedCost(line, { ...base, modelId: m.id }, now),
    }))
    .sort((a, b) => a.tuned - b.tuned);
}

/** Cheapest candidate, except that near-ties go to the given provider, then to the stronger model. */
function cheapest(candidates: Candidate[], provider: ProviderId): Candidate | undefined {
  if (candidates.length === 0) return undefined;
  const best = Math.min(...candidates.map((c) => c.tuned));
  const stays = (c: Candidate) => Number(getModel(c.modelId).provider === provider);
  const score = (c: Candidate) => EVIDENCE[c.modelId].index ?? 0;
  return candidates
    .filter((c) => c.tuned <= best + Math.max(TIE.usd, best * TIE.share))
    .sort((a, b) => stays(b) - stays(a) || score(b) - score(a))[0];
}

function pickModel(line: WorkloadLine, ranked: Candidate[], now: Date): string {
  const stay = {
    asIs: planCost(line, currentPlan(line), now),
    tuned: tunedCost(line, currentPlan(line), now),
  };
  const better = ranked.filter(
    (c) =>
      c.modelId !== line.modelId &&
      c.asIs <= stay.asIs &&
      worthIt(stay.tuned - c.tuned, stay.tuned, MIN_SAVING.switchModel),
  );
  return cheapest(better, getModel(line.modelId).provider)?.modelId ?? line.modelId;
}

function pickRouting(line: WorkloadLine, plan: Plan, now: Date): Plan["routing"] {
  // "Must stay frontier" means every request, so we never split that traffic.
  if (line.quality === "frontier") return null;
  const share = EASY_SHARE[line.taskType];
  const candidates = rankCandidates(line, "capable", now).filter((c) => c.modelId !== plan.modelId);
  const target = cheapest(candidates, getModel(plan.modelId).provider);
  if (!target) return null;
  const routing = { modelId: target.modelId, share };

  const before = tunedCost(line, plan, now);
  const after = tunedCost(line, { ...plan, routing }, now);
  const helpsAsIs = planCost(line, { ...plan, routing }, now) <= planCost(line, plan, now);
  return helpsAsIs && worthIt(before - after, before, MIN_SAVING.routing) ? routing : null;
}

const currentPlan = (line: WorkloadLine): Plan => ({
  modelId: line.modelId,
  routing: null,
  useCaching: line.alreadyCaching,
  useBatch: line.alreadyBatching,
});

/**
 * Levers are applied one after another, each on the bill the previous one left behind:
 *
 * 1. downgrade - decides which model's prices everything else is measured in
 * 2. routing   - decides which requests leave that model
 * 3. caching   - discounts the input that is left, at the chosen models' cache prices
 * 4. batch     - halves what can wait, giving up most cache hits on that traffic
 *
 * Each lever is credited with the drop it causes, so the parts always add up to the total.
 */
export function analyseLine(line: WorkloadLine, now: Date): LineResult {
  const start = currentPlan(line);
  const currentCost = planCost(line, start, now);
  const required = REQUIRED_TIER[line.quality];
  const ranked = rankCandidates(line, required, now);

  const levers: LeverSavings = { downgrade: 0, routing: 0, caching: 0, batch: 0 };
  let plan = start;
  let cost = currentCost;
  const apply = (lever: keyof LeverSavings, next: Plan) => {
    const nextCost = planCost(line, next, now);
    levers[lever] = cost - nextCost;
    plan = next;
    cost = nextCost;
  };

  const modelId = pickModel(line, ranked, now);
  if (modelId !== line.modelId) apply("downgrade", { ...plan, modelId });

  const routing = pickRouting(line, plan, now);
  if (routing) apply("routing", { ...plan, routing });

  const tuned = tune(line, plan, now);
  if (tuned.useCaching !== plan.useCaching) apply("caching", { ...plan, useCaching: true });
  if (tuned.useBatch !== plan.useBatch) apply("batch", { ...plan, useBatch: true });

  const result: LineResult = {
    line,
    currentCost,
    optimisedCost: cost,
    savings: currentCost - cost,
    recommendedModelId: plan.modelId,
    routing: plan.routing,
    useCaching: plan.useCaching,
    useBatch: plan.useBatch,
    levers,
    standalone: standaloneSavings(line, ranked, now),
    savingsWithoutSwitching: currentCost - tunedCost(line, start, now),
    options: topOptions(line, ranked, plan.modelId),
    action: "",
    reason: "",
    notes: notesFor(line, plan, required, now),
  };
  result.action = describeAction(result);
  result.reason = describeReason(result);
  return result;
}

function standaloneSavings(line: WorkloadLine, ranked: Candidate[], now: Date): LeverSavings {
  const start = currentPlan(line);
  const base = planCost(line, start, now);
  const saves = (plan: Plan) => Math.max(0, base - planCost(line, plan, now));
  const routing = pickRouting(line, start, now);
  return {
    downgrade: saves({ ...start, modelId: pickModel(line, ranked, now) }),
    routing: routing ? saves({ ...start, routing }) : 0,
    caching: saves({ ...start, useCaching: true }),
    batch: saves({ ...start, useBatch: true }),
  };
}

function topOptions(line: WorkloadLine, ranked: Candidate[], recommendedId: string): ModelOption[] {
  const top = ranked.slice(0, 3);
  const recommended = ranked.find((c) => c.modelId === recommendedId);
  if (recommended && !top.includes(recommended)) top[top.length - 1] = recommended;
  return top.map((c) => ({
    modelId: c.modelId,
    monthlyCost: c.tuned,
    tier: tierFor(c.modelId, line.taskType),
    isCurrent: c.modelId === line.modelId,
    isRecommended: c.modelId === recommendedId,
    tradeOff: describeTradeOff(line, c.modelId),
  }));
}

function describeTradeOff(line: WorkloadLine, modelId: string): string {
  if (modelId === line.modelId) return "What you run today. Nothing to migrate or re-test.";
  const model = getModel(modelId);
  const current = getModel(line.modelId);
  const parts: string[] = [];
  const [to, from] = [EVIDENCE[modelId].index, EVIDENCE[line.modelId]?.index ?? null];
  if (to !== null && from !== null) {
    if (to < from) parts.push(`Scores ${to} against ${from} for your current model on the Intelligence Index.`);
    else if (to > from) parts.push(`Scores higher than your current model (${to} against ${from}).`);
    else parts.push(`Scores the same as your current model (${to}).`);
  } else if (to !== null) {
    parts.push(`Scores ${to} on the Intelligence Index; your current model has no published score.`);
  }
  parts.push(
    model.provider === current.provider
      ? "Same API, so switching is a one-line change."
      : `New provider (${PROVIDERS[model.provider]}): new key, new SDK or base URL, prompts to re-test.`,
  );
  if (model.provider === "deepseek" && current.provider !== "deepseek") {
    parts.push("The price blends peak and off-peak hours. DeepSeek processes data in China, so check your compliance rules first.");
  }
  return parts.join(" ");
}

const percent = (share: number) => `${Math.round(share * 100)}%`;

function describeAction(r: LineResult): string {
  const steps: string[] = [];
  if (r.recommendedModelId !== r.line.modelId) steps.push(`Move to ${getModel(r.recommendedModelId).name}`);
  if (r.routing) steps.push(`send the easy ${percent(r.routing.share)} to ${getModel(r.routing.modelId).name}`);
  if (r.levers.caching > 0) steps.push("cache the repeated prefix");
  if (r.levers.batch > 0) {
    steps.push(
      getModel(r.recommendedModelId).deferredKind === "offpeak"
        ? "run what can wait in off-peak hours"
        : "send what can wait through the batch API",
    );
  }
  if (steps.length === 0) return `Keep ${getModel(r.line.modelId).name}`;
  const text = steps.length === 1 ? steps[0] : `${steps.slice(0, -1).join(", ")} and ${steps.at(-1)}`;
  return text[0].toUpperCase() + text.slice(1);
}

function describeReason(r: LineResult): string {
  const { line } = r;
  const task = TASK_PHRASES[line.taskType];
  const model = getModel(r.recommendedModelId);
  if (r.recommendedModelId !== line.modelId) {
    const tier = TIER_LABELS[tierFor(model.id, line.taskType)].toLowerCase();
    const asked = TIER_LABELS[REQUIRED_TIER[line.quality]].toLowerCase();
    const bar = asked === "frontier" ? "frontier" : `${asked} or better`;
    const price =
      r.options[0]?.modelId === model.id
        ? "and of the models that qualify it costs the least"
        : model.provider === getModel(line.modelId).provider
          ? "and it costs about the same as the cheapest that qualifies, without changing provider"
          : "and it costs about the same as the cheapest that qualifies, with a higher score";
    return `You asked for "${QUALITY_LEVELS[line.quality].toLowerCase()}", which we read as ${bar}. ${model.name} is rated ${tier} for ${task}, ${price}.`;
  }
  const biggest = LEVERS.reduce((a, b) => (r.levers[b] > r.levers[a] ? b : a));
  if (r.levers[biggest] <= 0) {
    return `No change we can defend would save enough on this line to be worth the work.`;
  }
  const why = {
    downgrade: "",
    routing: `About ${percent(r.routing?.share ?? 0)} of ${task} requests should be easy enough for a smaller model.`,
    caching: `${line.repeatedPrefixPct}% of every prompt is the same text, and you pay full price for it each time.`,
    batch: `${line.deferrablePct}% of these requests can wait, and waiting costs less.`,
  }[biggest];
  return `${model.name} is already the right model here. ${why}`;
}

function notesFor(line: WorkloadLine, plan: Plan, required: Tier, now: Date): string[] {
  const notes: string[] = [];
  const current = getModel(line.modelId);
  const currentTier = tierFor(line.modelId, line.taskType);
  if (currentTier === "unrated") {
    notes.push(`${current.name} has no published score we could use, so we can't say how it compares on quality.`);
  } else if (!meets(currentTier, required)) {
    notes.push(
      `${current.name} is rated ${TIER_LABELS[currentTier].toLowerCase()} for this task, below the level you asked for. We only look for savings, so we haven't suggested paying more.`,
    );
  }
  const used = [plan.modelId, ...(plan.routing ? [plan.routing.modelId] : [])];
  for (const id of used) {
    const model = getModel(id);
    if (tokenFactor(model, current) > 1) {
      notes.push(`${model.name} is costed at 1.3x your token counts, because recent Claude tokenizers split text into more tokens.`);
    }
    if (model.upcoming && now < new Date(`${model.upcoming.effective}T00:00:00Z`)) {
      notes.push(
        id === line.modelId
          ? `Heads up: ${model.name} ${model.upcoming.note}. Today's price is used here.`
          : `${model.name} is costed at its later price: ${model.upcoming.note}.`,
      );
    }
  }
  if (line.repeatedPrefixPct > 0 && !plan.useCaching) {
    const prefix = Math.round((line.inputTokens * line.repeatedPrefixPct) / 100);
    const min = getModel(plan.modelId).cache.minPrefixTokens;
    if (prefix < min) {
      notes.push(`Your repeated prefix is about ${prefix.toLocaleString("en-US")} tokens, under the ${min.toLocaleString("en-US")} we require before crediting caching on ${getModel(plan.modelId).name}.`);
    }
  }
  if (line.deferrablePct > 0 && plan.useCaching && !plan.useBatch) {
    notes.push("We left batch out: on this line it would save too little, or cost more by losing cache hits.");
  }
  return notes;
}

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);

function verdictFor(savings: number, current: number): Verdict {
  if (savings < LEAN_SAVINGS_USD || savings < current * LEAN_SAVINGS_SHARE) return "lean";
  return savings > HIGH_SAVINGS_USD ? "high" : "moderate";
}

export function analyseWorkload(lines: WorkloadLine[], now: Date = new Date()): ReportResult {
  for (const line of lines) {
    if (!findModel(line.modelId)) throw new Error(`Unknown model id: ${line.modelId}`);
  }
  const results = lines.map((line) => analyseLine(line, now));
  const currentMonthly = sum(results.map((r) => r.currentCost));
  const optimisedMonthly = sum(results.map((r) => r.optimisedCost));
  const monthlySavings = currentMonthly - optimisedMonthly;
  const leverTotal = (lever: keyof LeverSavings) => sum(results.map((r) => r.levers[lever]));
  return {
    pricingVersion: PRICING_VERSION,
    computedAt: now.toISOString(),
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPct: currentMonthly > 0 ? (monthlySavings / currentMonthly) * 100 : 0,
    levers: {
      downgrade: leverTotal("downgrade"),
      routing: leverTotal("routing"),
      caching: leverTotal("caching"),
      batch: leverTotal("batch"),
    },
    savingsWithoutSwitching: sum(results.map((r) => r.savingsWithoutSwitching)),
    committedExtraMonthly: optimisedMonthly * COMMITTED_DISCOUNT,
    verdict: verdictFor(monthlySavings, currentMonthly),
    lines: results,
  };
}
