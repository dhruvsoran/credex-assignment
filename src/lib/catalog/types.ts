export const PROVIDERS = {
  openai: "OpenAI",
  anthropic: "Anthropic",
  google: "Google",
  mistral: "Mistral",
  deepseek: "DeepSeek",
  groq: "Groq (open weights)",
} as const;
export type ProviderId = keyof typeof PROVIDERS;

export const TASK_TYPES = {
  chat: "Chat",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
} as const;
export type TaskType = keyof typeof TASK_TYPES;

/** The same names, for use inside a sentence. */
export const TASK_PHRASES: Record<TaskType, string> = {
  chat: "chat",
  classification: "classification",
  summarisation: "summarisation",
  code: "code generation",
  rag: "document Q&A",
  agentic: "multi-step agent work",
};

export const QUALITY_LEVELS = {
  frontier: "Must stay frontier",
  good_enough: "Good enough is fine",
  cheapest: "Cheapest that works",
} as const;
export type Quality = keyof typeof QUALITY_LEVELS;

/** USD per 1M tokens. */
export interface Rates {
  input: number;
  output: number;
  /** null when the provider publishes no cached-input price for this model. */
  cachedInput: number | null;
  /** Price of writing the prefix into the cache. Equals `input` where writes carry no surcharge. */
  cacheWrite: number;
}

export interface PriceSet {
  standard: Rates;
  /** Rates for traffic that can wait. null when the provider has no such option. */
  deferred: Rates | null;
}

export interface LlmModel {
  id: string;
  provider: ProviderId;
  name: string;
  apiId: string;
  /** Position in the provider's own line-up. */
  position: "flagship" | "mid-tier" | "smallest";
  price: PriceSet;
  /** Higher rates that replace `price` when a single prompt exceeds the threshold. */
  longContext?: { aboveTokens: number; price: PriceSet };
  /** Announced price change. New adopters are costed at the later price. */
  upcoming?: { effective: string; price: PriceSet; note: string };
  /** How traffic that can wait gets cheaper: a batch API, or running it in off-peak hours. */
  deferredKind: "batch" | "offpeak";
  cache: { minPrefixTokens: number; ttlMinutes: number };
  source: {
    url: string;
    checked: string;
    /** "secondary" means the official page could not be opened and the figure came from sites quoting it. */
    confidence: "official" | "secondary";
    detail?: string;
  };
}
