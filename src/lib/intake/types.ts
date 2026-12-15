import type { WorkloadLine } from "../engine/types";

/** The fields the model fills in. Everything else on a line is set by code. */
export const INTAKE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "taskType",
  "quality",
  "repeatedPrefixPct",
  "deferrablePct",
] as const;
export type IntakeField = (typeof INTAKE_FIELDS)[number];

export interface DraftLine extends WorkloadLine {
  /** Fields the person did not state, so they must check them. */
  inferred: IntakeField[];
}

export type IntakeFailure = "ai_off" | "rate_limited" | "cap_reached" | "timeout" | "unavailable" | "invalid";

export type IntakeResponse = { ok: true; lines: DraftLine[] } | { ok: false; reason: IntakeFailure };

export const INTAKE_FAILURE_MESSAGES: Record<IntakeFailure, string> = {
  ai_off: "Reading descriptions is switched off right now. Fill in the form below and you'll get the same report.",
  rate_limited: "You've used the description reader a few times in a row. Fill in the form below, or try again in an hour.",
  cap_reached: "The description reader has hit its daily budget. Fill in the form below and you'll get the same report.",
  timeout: "Reading your description took too long, so we stopped. Fill in the form below, or try again.",
  unavailable: "We couldn't reach the model that reads descriptions. Fill in the form below, or try again.",
  invalid: "We couldn't turn that into a workload. Add what the job does and how often it runs, or fill in the form below.",
};
