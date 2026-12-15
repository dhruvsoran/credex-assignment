import type { LlmModel, PriceSet, ProviderId, Rates } from "./types";

/** Bump whenever a price changes. Saved reports store the version they were computed with. */
export const PRICING_VERSION = "2026-12-15";

const rates = (input: number, output: number, cachedInput: number | null, cacheWrite = input): Rates => ({
  input,
  output,
  cachedInput,
  cacheWrite,
});

const scale = (r: Rates, factor: number): Rates => ({
  input: r.input * factor,
  output: r.output * factor,
  cachedInput: r.cachedInput === null ? null : r.cachedInput * factor,
  cacheWrite: r.cacheWrite * factor,
});

/** Providers whose batch tier halves every rate, cached reads included. */
const halfPriceBatch = (standard: Rates): PriceSet => ({ standard, deferred: scale(standard, 0.5) });

/** Groq: batch is half price, but the cache discount does not stack on top of it. */
const groqBatch = (standard: Rates): PriceSet => ({
  standard,
  deferred: { ...scale(standard, 0.5), cachedInput: null },
});

/**
 * DeepSeek charges double in peak hours: 01:00-04:00 and 06:00-10:00 UTC, Monday to Friday.
 * That is 7h x 5 days = 35 of the week's 168 hours. We assume traffic is spread evenly over the
 * week, so the everyday rate is the time-weighted blend. Work that can wait runs off-peak.
 */
export const DEEPSEEK_PEAK_SHARE = 35 / 168;
const deepseekPrice = (offPeak: Rates): PriceSet => ({
  standard: scale(offPeak, 1 + DEEPSEEK_PEAK_SHARE),
  deferred: offPeak,
});
export const DEEPSEEK_OFF_PEAK = {
  flash: rates(0.15, 0.6, 0.003),
  pro: rates(0.66, 1.98, 0.022),
};

const OPENAI_URL = "https://developers.openai.com/api/docs/pricing";
const ANTHROPIC_URL = "https://platform.claude.com/docs/en/about-claude/pricing";
const GEMINI_URL = "https://ai.google.dev/gemini-api/docs/pricing";
const GOOGLE_CLOUD_URL = "https://cloud.google.com/model-garden/pricing";
const MISTRAL_URL = "https://docs.mistral.ai/inference/pricing";
const DEEPSEEK_URL = "https://api-docs.deepseek.com/quick_start/pricing";
const GROQ_URL = "https://console.groq.com/docs/models";

const CHECKED = "2026-12-15";
const official = (url: string, detail?: string): LlmModel["source"] => ({
  url,
  checked: CHECKED,
  confidence: "official",
  detail,
});

const openai = (
  id: string,
  name: string,
  position: LlmModel["position"],
  [input, output, cached, write]: [number, number, number, number],
): LlmModel => ({
  id,
  provider: "openai",
  name,
  apiId: id,
  position,
  price: halfPriceBatch(rates(input, output, cached, write)),
  // Prompts over 272k tokens: input side x2, output x1.5.
  longContext: {
    aboveTokens: 272_000,
    price: halfPriceBatch(rates(input * 2, output * 1.5, cached * 2, write * 2)),
  },
  deferredKind: "batch",
  cache: { minPrefixTokens: 1024, ttlMinutes: 30 },
  source: official(OPENAI_URL),
});

const anthropic = (
  id: string,
  name: string,
  apiId: string,
  position: LlmModel["position"],
  [input, output, cached, write]: [number, number, number, number],
): LlmModel => ({
  id,
  provider: "anthropic",
  name,
  apiId,
  position,
  price: halfPriceBatch(rates(input, output, cached, write)),
  deferredKind: "batch",
  // Minimum prefix differs by model. 4,096 is the cautious end, so short prompts get no credit.
  cache: { minPrefixTokens: 4096, ttlMinutes: 5 },
  source: official(ANTHROPIC_URL),
});

const mistral = (
  id: string,
  name: string,
  position: LlmModel["position"],
  [input, output, cached]: [number, number, number | null],
): LlmModel => ({
  id,
  provider: "mistral",
  name,
  apiId: id,
  position,
  price: halfPriceBatch(rates(input, output, cached)),
  deferredKind: "batch",
  cache: { minPrefixTokens: 64, ttlMinutes: 5 },
  source: official(MISTRAL_URL),
});

const gemini4Upcoming = (input: number, output: number, cached: number): LlmModel["upcoming"] => ({
  effective: "2027-01-12",
  price: halfPriceBatch(rates(input, output, cached, input * 1.25)),
  note: "cache writes start costing 1.25x input on 12 January 2027",
});

export const MODELS: readonly LlmModel[] = [
  openai("gpt-6.3-astra", "GPT-6.3 Astra", "flagship", [8, 40, 0.4, 10]),
  openai("gpt-6.2-sol", "GPT-6.2 Sol", "mid-tier", [2, 10, 0.1, 2.5]),
  openai("gpt-6.1-terra", "GPT-6.1 Terra", "mid-tier", [1, 5, 0.05, 1.25]),
  openai("gpt-6-luna", "GPT-6 Luna", "smallest", [0.1, 0.5, 0.01, 0.125]),

  anthropic("claude-fable-5.2", "Claude Fable 5.2", "claude-fable-5-2", "flagship", [8, 40, 0.2, 10]),
  anthropic("claude-opus-5.5", "Claude Opus 5.5", "claude-opus-5-5", "mid-tier", [4, 20, 0.2, 5]),
  anthropic("claude-sonnet-5.5", "Claude Sonnet 5.5", "claude-sonnet-5-5", "mid-tier", [2, 10, 0.1, 2.5]),
  {
    ...anthropic("claude-haiku-5.5", "Claude Haiku 5.5", "claude-haiku-5-5", "smallest", [0.1, 0.5, 0.01, 0.125]),
    longContext: { aboveTokens: 100_000, price: halfPriceBatch(rates(0.5, 2.5, 0.05, 0.625)) },
  },

  {
    id: "gemini-4-carbon",
    provider: "google",
    name: "Gemini 4 Carbon",
    apiId: "gemini-4-carbon",
    position: "flagship",
    price: halfPriceBatch(rates(4, 20, 0.2)),
    upcoming: gemini4Upcoming(4, 20, 0.2),
    deferredKind: "batch",
    cache: { minPrefixTokens: 4096, ttlMinutes: 5 },
    source: {
      url: GEMINI_URL,
      checked: CHECKED,
      confidence: "secondary",
      detail:
        "Read from sites quoting Google's page (hourtick.com, maximem.ai); the official copy available to us predated Gemini 4.",
    },
  },
  {
    id: "gemini-4-neon",
    provider: "google",
    name: "Gemini 4 Neon",
    apiId: "gemini-4-neon",
    position: "flagship",
    price: halfPriceBatch(rates(3, 15, 0.15)),
    upcoming: gemini4Upcoming(3, 15, 0.15),
    deferredKind: "batch",
    cache: { minPrefixTokens: 4096, ttlMinutes: 5 },
    source: {
      url: GEMINI_URL,
      checked: CHECKED,
      confidence: "secondary",
      detail:
        "Read from sites quoting Google's page (datacamp.com, aiprices.app); the official copy available to us predated Gemini 4.",
    },
  },
  {
    id: "gemini-3.8-flash",
    provider: "google",
    name: "Gemini 3.8 Flash",
    apiId: "gemini-3.8-flash",
    position: "mid-tier",
    price: halfPriceBatch(rates(0.75, 3.75, 0.075)),
    upcoming: {
      effective: "2027-01-01",
      price: halfPriceBatch(rates(1.5, 7.5, 0.15)),
      note: "introductory price doubles on 1 January 2027",
    },
    deferredKind: "batch",
    cache: { minPrefixTokens: 4096, ttlMinutes: 5 },
    source: official(GOOGLE_CLOUD_URL),
  },
  {
    id: "gemini-3.5-flash-lite",
    provider: "google",
    name: "Gemini 3.5 Flash-Lite",
    apiId: "gemini-3.5-flash-lite",
    position: "smallest",
    price: halfPriceBatch(rates(0.3, 2.5, 0.03)),
    deferredKind: "batch",
    cache: { minPrefixTokens: 4096, ttlMinutes: 5 },
    source: official(GOOGLE_CLOUD_URL),
  },

  mistral("mistral-large-4-0", "Mistral Large 4", "flagship", [0.7, 2.1, 0.07]),
  mistral("mistral-small-4-0", "Mistral Small 4", "mid-tier", [0.15, 0.6, null]),
  mistral("ministral-3-3b", "Ministral 3 (3B)", "smallest", [0.1, 0.1, null]),

  {
    id: "deepseek-v4-pro",
    provider: "deepseek",
    name: "DeepSeek V4 Pro",
    apiId: "deepseek-v4-pro",
    position: "flagship",
    price: deepseekPrice(DEEPSEEK_OFF_PEAK.pro),
    deferredKind: "offpeak",
    cache: { minPrefixTokens: 1024, ttlMinutes: 60 },
    source: official(DEEPSEEK_URL, "DeepSeek sells two chat models, so there is no separate mid-tier entry."),
  },
  {
    id: "deepseek-flash",
    provider: "deepseek",
    name: "DeepSeek V4.1 Flash",
    apiId: "deepseek-flash",
    position: "smallest",
    price: deepseekPrice(DEEPSEEK_OFF_PEAK.flash),
    deferredKind: "offpeak",
    cache: { minPrefixTokens: 1024, ttlMinutes: 60 },
    source: official(DEEPSEEK_URL),
  },

  {
    id: "groq-gpt-oss-120b",
    provider: "groq",
    name: "gpt-oss-120b",
    apiId: "openai/gpt-oss-120b",
    position: "flagship",
    price: groqBatch(rates(0.33, 0.71, 0.165)),
    deferredKind: "batch",
    cache: { minPrefixTokens: 1024, ttlMinutes: 120 },
    source: official(GROQ_URL),
  },
  {
    id: "groq-qwen3.8-27b",
    provider: "groq",
    name: "Qwen3.8 27B (preview)",
    apiId: "qwen/qwen3.8-27b",
    position: "mid-tier",
    price: groqBatch(rates(0.8, 4, null)),
    deferredKind: "batch",
    cache: { minPrefixTokens: 1024, ttlMinutes: 120 },
    source: official(GROQ_URL, "Groq says preview models should not be used in production."),
  },
  {
    id: "groq-gpt-oss-20b",
    provider: "groq",
    name: "gpt-oss-20b",
    apiId: "openai/gpt-oss-20b",
    position: "smallest",
    price: groqBatch(rates(0.17, 0.36, 0.085)),
    deferredKind: "batch",
    cache: { minPrefixTokens: 1024, ttlMinutes: 120 },
    source: official(GROQ_URL),
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));
export const MODEL_IDS = MODELS.map((m) => m.id);

export function findModel(id: string): LlmModel | undefined {
  return BY_ID.get(id);
}

export function getModel(id: string): LlmModel {
  const model = BY_ID.get(id);
  if (!model) throw new Error(`Unknown model id: ${id}`);
  return model;
}

export function modelsByProvider(provider: ProviderId): LlmModel[] {
  return MODELS.filter((m) => m.provider === provider);
}

/** The price someone already on the model pays today. */
export function priceToday(model: LlmModel, now: Date): PriceSet {
  const change = model.upcoming;
  return change && now >= new Date(`${change.effective}T00:00:00Z`) ? change.price : model.price;
}

/**
 * The price we quote to someone thinking of switching to the model. Announced increases are
 * applied straight away, so an annual saving never rests on a promotion that is about to end.
 */
export function priceForAdopters(model: LlmModel): PriceSet {
  return model.upcoming?.price ?? model.price;
}
