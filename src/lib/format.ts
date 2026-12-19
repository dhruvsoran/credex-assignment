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

/**
 * Rupees per US dollar, rounded. Wise's mid-market rate was 94.85 on 2026-12-19. Prices are set in
 * dollars, so rupee amounts are only a guide and are always shown beside the dollar figure.
 */
export const INR_PER_USD = 95;
export const INR_RATE_DATE = "2026-12-19";

/** "₹1,97,600": rounded to the nearest hundred, grouped the Indian way. */
export function inr(valueUsd: number): string {
  const rupees = Math.round((valueUsd * INR_PER_USD) / 100) * 100;
  return `₹${rupees.toLocaleString("en-IN")}`;
}

/** Per-token list prices need more precision than totals. */
export const price = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 4 })}`;

export const count = (value: number) => value.toLocaleString("en-US");

/** Old reports can mention a model we have since removed. */
export const modelName = (id: string) => findModel(id)?.name ?? id;

export const lineTitle = (line: WorkloadLine, index: number) =>
  line.label || `Workload ${index + 1}: ${TASK_TYPES[line.taskType].toLowerCase().replace("rag / q&a", "RAG / Q&A")}`;
