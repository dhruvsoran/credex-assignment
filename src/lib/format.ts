import { findModel } from "./catalog/pricing";
import { TASK_TYPES } from "./catalog/types";
import type { WorkloadLine } from "./engine/types";

/** Whole dollars, with cents only when the amount is under $10. */
export function usd(value: number): string {
  const digits = Math.abs(value) < 10 && Math.round(value * 100) % 100 !== 0 ? 2 : 0;
  return value.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

/** Per-token list prices need more precision than totals. */
export const price = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

export const count = (value: number) => value.toLocaleString("en-US");

/** Old reports can mention a model we have since removed. */
export const modelName = (id: string) => findModel(id)?.name ?? id;

export const lineTitle = (line: WorkloadLine, index: number) =>
  line.label || `Workload ${index + 1}: ${TASK_TYPES[line.taskType].toLowerCase().replace("rag / q&a", "RAG / Q&A")}`;
