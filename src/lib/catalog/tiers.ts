import type { Quality, TaskType } from "./types";

export const TIERS = ["basic", "capable", "strong", "frontier"] as const;
export type Tier = (typeof TIERS)[number];

export const TIER_LABELS: Record<Tier | "unrated", string> = {
  frontier: "Frontier",
  strong: "Strong",
  capable: "Capable",
  basic: "Basic",
  unrated: "Not rated",
};

export const AA_URL = "https://artificialanalysis.ai/leaderboards/models";
export const AA_V5_URL =
  "https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/";
export const VECTARA_URL = "https://github.com/vectara/hallucination-leaderboard";

export interface Evidence {
  /** Artificial Analysis Intelligence Index, highest reasoning setting. null = no published score. */
  index: number | null;
  indexUrl?: string;
  /** Vectara hallucination rate, %, when the exact model is listed. */
  hallucinationRate?: number;
}

export const EVIDENCE: Record<string, Evidence> = {
  "gpt-6.3-astra": { index: 64 },
  "gpt-6.2-sol": { index: 57 },
  "gpt-6.1-terra": { index: 51 },
  "gpt-6-luna": { index: 28 },
  "claude-fable-5.2": { index: 65 },
  "claude-opus-5.5": { index: 59, hallucinationRate: 9.9 },
  "claude-sonnet-5.5": { index: 55 },
  "claude-haiku-5.5": { index: 37 },
  "gemini-4-carbon": { index: 60 },
  "gemini-4-neon": { index: 62 },
  "gemini-3.8-flash": { index: 31, indexUrl: AA_V5_URL },
  "gemini-3.5-flash-lite": { index: 12 },
  "mistral-large-4-0": { index: 26 },
  "mistral-small-4-0": { index: 4 },
  "ministral-3-3b": { index: null },
  "deepseek-v4-pro": { index: 23, hallucinationRate: 8.6 },
  "deepseek-flash": { index: 32, hallucinationRate: 4.2 },
  "groq-gpt-oss-120b": { index: 4, hallucinationRate: 14.2 },
  "groq-qwen3.8-27b": { index: null },
  "groq-gpt-oss-20b": { index: null },
};

type Cutoffs = Record<Exclude<Tier, "basic">, number>;

/** Lowest index score that earns each tier. Harder tasks need more headroom. */
export const CUTOFFS: Record<TaskType, Cutoffs> = {
  chat: { frontier: 55, strong: 30, capable: 20 },
  rag: { frontier: 55, strong: 30, capable: 20 },
  summarisation: { frontier: 55, strong: 25, capable: 10 },
  classification: { frontier: 50, strong: 20, capable: 4 },
  code: { frontier: 55, strong: 45, capable: 30 },
  agentic: { frontier: 55, strong: 45, capable: 30 },
};

/** Tasks where the answer must stick to supplied text. */
export const GROUNDED_TASKS: readonly TaskType[] = ["rag", "summarisation"];
/** A grounded-task model above this published hallucination rate is capped at Basic. */
export const MAX_HALLUCINATION_RATE = 12;

export function tierFor(modelId: string, task: TaskType): Tier | "unrated" {
  const evidence = EVIDENCE[modelId];
  if (!evidence || evidence.index === null) return "unrated";
  const rate = evidence.hallucinationRate;
  if (GROUNDED_TASKS.includes(task) && rate !== undefined && rate > MAX_HALLUCINATION_RATE) return "basic";
  const cut = CUTOFFS[task];
  if (evidence.index >= cut.frontier) return "frontier";
  if (evidence.index >= cut.strong) return "strong";
  if (evidence.index >= cut.capable) return "capable";
  return "basic";
}

export const REQUIRED_TIER: Record<Quality, Tier> = {
  frontier: "frontier",
  good_enough: "strong",
  cheapest: "capable",
};

export function meets(tier: Tier | "unrated", required: Tier): boolean {
  return tier !== "unrated" && TIERS.indexOf(tier) >= TIERS.indexOf(required);
}
