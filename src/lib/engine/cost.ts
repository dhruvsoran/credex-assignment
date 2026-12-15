import { getModel, priceForAdopters, priceToday } from "../catalog/pricing";
import type { LlmModel, PriceSet, Rates } from "../catalog/types";
import {
  BATCH_CACHE_HIT_RATE,
  CLAUDE_TOKEN_FACTOR,
  MAX_CACHE_HIT_RATE,
  MINUTES_PER_MONTH,
  NEW_MODEL_OUTPUT_FACTOR,
} from "./constants";
import type { WorkloadLine } from "./types";

/** A concrete way to run one workload line. */
export interface Plan {
  modelId: string;
  routing: { modelId: string; share: number } | null;
  useCaching: boolean;
  useBatch: boolean;
}

/**
 * Chance that a request finds the prefix still cached, if requests arrive at random and any
 * request refreshes the cache. Low-volume workloads correctly get almost no credit.
 */
export function cacheHitRate(requestsPerMonth: number, ttlMinutes: number): number {
  const expectedArrivals = (requestsPerMonth / MINUTES_PER_MONTH) * ttlMinutes;
  return Math.min(MAX_CACHE_HIT_RATE, 1 - Math.exp(-expectedArrivals));
}

function inputCostPerRequest(
  rates: Rates,
  inputTokens: number,
  prefixTokens: number,
  hitRate: number,
): number {
  const uncached = inputTokens * rates.input;
  if (rates.cachedInput === null || prefixTokens === 0) return uncached;
  const prefixRate = hitRate * rates.cachedInput + (1 - hitRate) * rates.cacheWrite;
  // Writes can cost more than they save. Nobody would leave caching on then.
  return Math.min(uncached, (inputTokens - prefixTokens) * rates.input + prefixTokens * prefixRate);
}

interface Traffic {
  requests: number;
  inputTokens: number;
  outputTokens: number;
  prefixShare: number;
  deferrableShare: number;
}

function pricesFor(model: LlmModel, line: WorkloadLine, promptTokens: number, now: Date): PriceSet {
  if (model.longContext && promptTokens > model.longContext.aboveTokens) return model.longContext.price;
  return model.id === line.modelId ? priceToday(model, now) : priceForAdopters(model);
}

function trafficCost(
  model: LlmModel,
  prices: PriceSet,
  traffic: Traffic,
  useCaching: boolean,
  useBatch: boolean,
): number {
  const { requests, inputTokens, outputTokens } = traffic;
  const prefix = inputTokens * traffic.prefixShare;
  const prefixTokens = useCaching && prefix >= model.cache.minPrefixTokens ? prefix : 0;

  const cost = (count: number, rates: Rates, hitRate: number) =>
    (count * (inputCostPerRequest(rates, inputTokens, prefixTokens, hitRate) + outputTokens * rates.output)) /
    1_000_000;

  const allLive = cost(requests, prices.standard, cacheHitRate(requests, model.cache.ttlMinutes));
  if (!useBatch || !prices.deferred || traffic.deferrableShare === 0) return allLive;

  const waiting = requests * traffic.deferrableShare;
  const live = requests - waiting;
  const waitingHitRate =
    model.deferredKind === "batch" ? BATCH_CACHE_HIT_RATE : cacheHitRate(waiting, model.cache.ttlMinutes);
  const split =
    cost(live, prices.standard, cacheHitRate(live, model.cache.ttlMinutes)) +
    cost(waiting, prices.deferred, waitingHitRate);
  // With a long, hot cached prefix, batch can be the more expensive route. Then don't batch.
  return Math.min(allLive, split);
}

/** Tokens measured on the current model, converted to what the target model would bill. */
export function tokenFactor(target: LlmModel, current: LlmModel): number {
  return target.provider === "anthropic" && current.provider !== "anthropic" ? CLAUDE_TOKEN_FACTOR : 1;
}

function shareCost(line: WorkloadLine, modelId: string, share: number, plan: Plan, now: Date): number {
  const model = getModel(modelId);
  const factor = tokenFactor(model, getModel(line.modelId));
  const inputTokens = line.inputTokens * factor;
  const headroom = modelId === line.modelId ? 1 : NEW_MODEL_OUTPUT_FACTOR;
  return trafficCost(
    model,
    pricesFor(model, line, inputTokens, now),
    {
      requests: line.requestsPerMonth * share,
      inputTokens,
      outputTokens: line.outputTokens * factor * headroom,
      prefixShare: line.repeatedPrefixPct / 100,
      deferrableShare: line.deferrablePct / 100,
    },
    plan.useCaching,
    plan.useBatch,
  );
}

/** Monthly USD cost of running a workload line under a plan. */
export function planCost(line: WorkloadLine, plan: Plan, now: Date): number {
  const easyShare = plan.routing?.share ?? 0;
  const main = shareCost(line, plan.modelId, 1 - easyShare, plan, now);
  return plan.routing ? main + shareCost(line, plan.routing.modelId, easyShare, plan, now) : main;
}
