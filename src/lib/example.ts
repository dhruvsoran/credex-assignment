import type { WorkloadLine } from "./engine/types";

/** The workload behind the meter on the home page. Its numbers come from the engine, not from copy. */
export const EXAMPLE_WORKLOAD: WorkloadLine = {
  id: "example",
  label: "Support assistant",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 120_000,
  inputTokens: 4000,
  outputTokens: 350,
  taskType: "chat",
  quality: "frontier",
  repeatedPrefixPct: 60,
  deferrablePct: 0,
  alreadyCaching: false,
  alreadyBatching: false,
};
