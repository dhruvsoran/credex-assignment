import { findModel } from "@/lib/catalog/pricing";
import type { WorkloadLine } from "@/lib/engine/types";
import type { DraftLine, IntakeField } from "@/lib/intake/types";
import { LIMITS } from "@/lib/limits";

export const NUMBER_FIELDS = ["requestsPerMonth", "inputTokens", "outputTokens"] as const;
export type NumberField = (typeof NUMBER_FIELDS)[number];

/** A line as the person types it. Numbers stay as text so "40k" and half-typed values survive a reload. */
export interface FormLine extends Omit<WorkloadLine, NumberField> {
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  inferred: IntakeField[];
}

export const blankLine = (id: string): FormLine => ({
  id,
  label: "",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: "",
  inputTokens: "",
  outputTokens: "",
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixPct: 0,
  deferrablePct: 0,
  alreadyCaching: false,
  alreadyBatching: false,
  inferred: [],
});

export const fromDraft = (draft: DraftLine): FormLine => ({
  ...draft,
  requestsPerMonth: draft.requestsPerMonth.toLocaleString("en-US"),
  inputTokens: draft.inputTokens.toLocaleString("en-US"),
  outputTokens: draft.outputTokens.toLocaleString("en-US"),
});

/** Reads "40,000", "40k" and "1.5m". Returns null for anything else. */
export function parseAmount(text: string): number | null {
  const match = /^\s*(\d[\d,\s]*(?:\.\d+)?|\.\d+)\s*([kmb])?\s*$/i.exec(text);
  if (!match) return null;
  const unit = { k: 1e3, m: 1e6, b: 1e9 }[match[2]?.toLowerCase() ?? ""] ?? 1;
  return Math.round(Number(match[1].replace(/[,\s]/g, "")) * unit);
}

const RANGES: Record<NumberField, { min: number; max: number }> = {
  requestsPerMonth: { min: 1, max: LIMITS.maxRequests },
  inputTokens: { min: 1, max: LIMITS.maxInputTokens },
  outputTokens: { min: 0, max: LIMITS.maxOutputTokens },
};

export function fieldError(field: NumberField, text: string): string | null {
  if (text.trim() === "") return "Enter a number. A rough guess is fine.";
  const value = parseAmount(text);
  if (value === null) return "Use a number such as 40,000 or 40k.";
  const { min, max } = RANGES[field];
  if (value < min) return `Enter ${min} or more.`;
  if (value > max) return `Enter ${max.toLocaleString("en-US")} or less.`;
  return null;
}

export const isValid = (line: FormLine) => NUMBER_FIELDS.every((f) => fieldError(f, line[f]) === null);

export function toWorkload({ inferred: _inferred, ...line }: FormLine): WorkloadLine {
  return {
    ...line,
    requestsPerMonth: parseAmount(line.requestsPerMonth) ?? 0,
    inputTokens: parseAmount(line.inputTokens) ?? 0,
    outputTokens: parseAmount(line.outputTokens) ?? 0,
  };
}

const STORAGE_KEY = "overspec:draft:v1";
export interface Draft {
  description: string;
  lines: FormLine[];
}

export function loadDraft(): Draft | null {
  try {
    const draft = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null") as Draft | null;
    if (!draft || !Array.isArray(draft.lines) || draft.lines.length === 0) return null;
    // A saved draft can name a model we have removed since.
    const lines = draft.lines.map((line) => {
      const merged = { ...blankLine(line.id), ...line };
      return findModel(merged.modelId) ? merged : { ...merged, modelId: blankLine("").modelId };
    });
    return { description: String(draft.description ?? ""), lines };
  } catch {
    return null;
  }
}

export function saveDraft(draft: Draft) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch {
    // Storage is blocked or full. The form still works, it just won't survive a reload.
  }
}

const MINE_KEY = "overspec:mine";
/** Remembers which reports were made in this browser, so their owner sees the save form. */
export function rememberReport(id: string) {
  try {
    localStorage.setItem(MINE_KEY, JSON.stringify([id, ...myReports()].slice(0, 50)));
  } catch {}
}
export function myReports(): string[] {
  try {
    const ids: unknown = JSON.parse(localStorage.getItem(MINE_KEY) ?? "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
