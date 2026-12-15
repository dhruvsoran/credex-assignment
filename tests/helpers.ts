import type { WorkloadLine } from "@/lib/engine/types";

export const NOW = new Date("2026-12-15T00:00:00Z");

export const line = (overrides: Partial<WorkloadLine> = {}): WorkloadLine => ({
  id: "t1",
  label: "Test",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 100_000,
  inputTokens: 2000,
  outputTokens: 500,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixPct: 0,
  deferrablePct: 0,
  alreadyCaching: false,
  alreadyBatching: false,
  ...overrides,
});
