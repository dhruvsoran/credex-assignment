import type { TaskType } from "../catalog/types";

/** 365 days x 24h x 60min / 12 */
export const MINUTES_PER_MONTH = 43_800;

/** Even a busy cache misses sometimes: deploys, evictions, requests landing on another machine. */
export const MAX_CACHE_HIT_RATE = 0.95;

/** Batch jobs run in parallel, so cache hits are best-effort. We credit a low fixed rate. */
export const BATCH_CACHE_HIT_RATE = 0.3;

/**
 * Anthropic documents that Claude models from 4.7 on produce about 30% more tokens for the same
 * text than earlier Claude models. The counts people give us come from their current provider's
 * tokenizer, so moving to Claude from elsewhere is costed at 1.3x tokens. We do not credit the
 * reverse move.
 */
export const CLAUDE_TOKEN_FACTOR = 1.3;

/**
 * Public scores are measured at each model's highest reasoning setting, and smaller models often
 * need longer answers or retries to get there. So any model the user doesn't run yet is costed at
 * 1.5x their current output tokens. This makes savings look smaller, never larger.
 */
export const NEW_MODEL_OUTPUT_FACTOR = 1.5;

/** Share of requests assumed easy enough for the cheapest adequate model. */
export const EASY_SHARE: Record<TaskType, number> = {
  chat: 0.3,
  classification: 0.4,
  summarisation: 0.3,
  rag: 0.3,
  code: 0.2,
  // A wrong turn early in a multi-step run spoils every later step.
  agentic: 0.1,
};

/** Meterline's committed-use discount, as given in the brief: flat 20% off list. */
export const COMMITTED_DISCOUNT = 0.2;

/** Changes smaller than this are not worth an engineer's time, so we don't suggest them. */
export const MIN_SAVING = {
  switchModel: { usd: 20, share: 0.1 },
  routing: { usd: 20, share: 0.05 },
  // Caching is usually a small code change. Batch means restructuring a job around a queue.
  caching: { usd: 5, share: 0 },
  batch: { usd: 10, share: 0.02 },
};

/** Two models this close in cost count as a tie, and we break ties by staying with one provider. */
export const TIE = { usd: 20, share: 0.02 };

export const HIGH_SAVINGS_USD = 1000;
export const LEAN_SAVINGS_USD = 50;
export const LEAN_SAVINGS_SHARE = 0.05;
