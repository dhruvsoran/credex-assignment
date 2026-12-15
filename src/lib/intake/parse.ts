import { z } from "zod";
import { getModel } from "../catalog/pricing";
import { LIMITS } from "../limits";
import { workloadFields } from "../workload-schema";
import { INTAKE_FIELDS, type DraftLine, type IntakeField } from "./types";

const intakeSchema = z.object({
  lines: z
    .array(z.object({ ...workloadFields, inferred: z.array(z.enum(INTAKE_FIELDS)) }))
    .min(1)
    .max(LIMITS.maxLines),
});

const MULTIPLIERS: Record<string, number> = { k: 1e3, thousand: 1e3, m: 1e6, mn: 1e6, million: 1e6, b: 1e9, billion: 1e9 };

/** Every number written in the text, with "40k", "1.5 million" and "200,000" expanded. */
export function numbersIn(text: string): number[] {
  const pattern = /(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|billion|mn|k|m|b)?\b/gi;
  return [...text.matchAll(pattern)].map(
    ([, digits, unit]) => Number(digits.replaceAll(",", "")) * (MULTIPLIERS[unit?.toLowerCase() ?? ""] ?? 1),
  );
}

/** Daily, weekday, weekly and hourly volumes turned into a month. */
const PER_MONTH = [1, 30, 22, 4, 4.33, 24 * 30];

function isStated(field: IntakeField, line: z.infer<typeof intakeSchema>["lines"][number], text: string, numbers: number[]) {
  const near = (value: number) => numbers.some((n) => Math.abs(n - value) <= value * 0.02);
  switch (field) {
    case "requestsPerMonth":
      return numbers.some((n) => PER_MONTH.some((f) => Math.abs(n * f - line.requestsPerMonth) <= line.requestsPerMonth * 0.02));
    case "inputTokens":
      return near(line.inputTokens);
    case "outputTokens":
      return near(line.outputTokens);
    case "modelId": {
      // "GPT-6.3 Astra" counts as stated only if its distinctive word appears.
      const name = getModel(line.modelId).name.toLowerCase().replace(/\(.*\)/, "").trim();
      const lastWord = name.split(/[\s]+/).at(-1) ?? name;
      return text.includes(lastWord);
    }
    default:
      return true;
  }
}

/**
 * Turns raw model output into form lines, or null if it isn't usable.
 *
 * We don't take the model's word for what was stated. Any number or model name that can't be
 * found in the person's own text is marked as inferred, whatever the model claimed.
 */
export function parseIntake(raw: string, description: string): DraftLine[] | null {
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return null;
  }
  const parsed = intakeSchema.safeParse(json);
  if (!parsed.success) return null;

  const text = description.toLowerCase();
  const numbers = numbersIn(description);
  return parsed.data.lines.map((line, i) => ({
    ...line,
    id: `ai-${i + 1}`,
    alreadyCaching: false,
    alreadyBatching: false,
    inferred: INTAKE_FIELDS.filter((f) => line.inferred.includes(f) || !isStated(f, line, text, numbers)),
  }));
}
