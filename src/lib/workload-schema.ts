import { z } from "zod";
import { MODEL_IDS } from "./catalog/pricing";
import { QUALITY_LEVELS, TASK_TYPES, type Quality, type TaskType } from "./catalog/types";
import { LIMITS } from "./limits";

const keys = <K extends string>(record: Record<K, unknown>) => Object.keys(record) as [K, ...K[]];

const pct = z.number().min(0).max(100);

export const workloadFields = {
  label: z.string().trim().max(LIMITS.labelChars),
  modelId: z.enum(MODEL_IDS as [string, ...string[]]),
  requestsPerMonth: z.number().int().min(1).max(LIMITS.maxRequests),
  inputTokens: z.number().int().min(1).max(LIMITS.maxInputTokens),
  outputTokens: z.number().int().min(0).max(LIMITS.maxOutputTokens),
  taskType: z.enum(keys<TaskType>(TASK_TYPES)),
  quality: z.enum(keys<Quality>(QUALITY_LEVELS)),
  repeatedPrefixPct: pct,
  deferrablePct: pct,
};

export const workloadLineSchema = z.object({
  id: z.string().min(1).max(40),
  ...workloadFields,
  alreadyCaching: z.boolean(),
  alreadyBatching: z.boolean(),
});

export const createReportSchema = z.object({
  lines: z.array(workloadLineSchema).min(1).max(LIMITS.maxLines),
});

export const leadSchema = z.object({
  reportId: z.string().regex(/^[A-Za-z0-9]{12}$/),
  kind: z.enum(["report", "call", "price_alert"]),
  email: z.email().max(254),
  company: z.string().trim().max(120).optional(),
  role: z.string().trim().max(120).optional(),
  spendBand: z.enum(["under_1k", "1k_10k", "10k_50k", "over_50k"]).optional(),
  /** Honeypot. Hidden from people, so a value means a bot filled it in. */
  website: z.string().max(200).optional(),
});
export type LeadInput = z.infer<typeof leadSchema>;
