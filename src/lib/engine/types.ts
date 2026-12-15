import type { Quality, TaskType } from "../catalog/types";
import type { Tier } from "../catalog/tiers";

export interface WorkloadLine {
  id: string;
  label: string;
  modelId: string;
  requestsPerMonth: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  quality: Quality;
  /** 0-100: share of each prompt that is identical from request to request. */
  repeatedPrefixPct: number;
  /** 0-100: share of requests that can wait up to 24 hours. */
  deferrablePct: number;
  /** Already getting these discounts, so they belong in today's cost, not in the savings. */
  alreadyCaching: boolean;
  alreadyBatching: boolean;
}

export const LEVERS = ["downgrade", "routing", "caching", "batch"] as const;
export type Lever = (typeof LEVERS)[number];
export type LeverSavings = Record<Lever, number>;

export interface ModelOption {
  modelId: string;
  monthlyCost: number;
  tier: Tier | "unrated";
  isCurrent: boolean;
  isRecommended: boolean;
  tradeOff: string;
}

export interface LineResult {
  line: WorkloadLine;
  currentCost: number;
  optimisedCost: number;
  savings: number;
  recommendedModelId: string;
  routing: { modelId: string; share: number } | null;
  useCaching: boolean;
  useBatch: boolean;
  /** Marginal saving of each lever, applied in LEVERS order. Adds up to `savings`. */
  levers: LeverSavings;
  /** What each lever would save alone on today's setup. Overlaps, so never summed. */
  standalone: LeverSavings;
  /** Saving from caching and batch alone, on the model in use today. No quality risk. */
  savingsWithoutSwitching: number;
  options: ModelOption[];
  action: string;
  reason: string;
  notes: string[];
}

export type Verdict = "high" | "moderate" | "lean";

export interface ReportResult {
  pricingVersion: string;
  computedAt: string;
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPct: number;
  levers: LeverSavings;
  savingsWithoutSwitching: number;
  /** Extra monthly saving from Meterline's 20% committed-use discount. Never in the headline. */
  committedExtraMonthly: number;
  verdict: Verdict;
  lines: LineResult[];
}
