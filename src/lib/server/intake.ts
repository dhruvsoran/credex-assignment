import "server-only";
import { getModel } from "../catalog/pricing";
import { parseIntake } from "../intake/parse";
import { buildUserPrompt, GEMINI_RESPONSE_SCHEMA, INTAKE_SYSTEM_PROMPT } from "../intake/prompt";
import type { IntakeResponse } from "../intake/types";
import type { Db } from "./db";
import { reserveSpend, settleSpend } from "./limits";

/** Fixed in code so the spend cap is always worked out from the price of the model we call. */
const INTAKE_MODEL_ID = "gemini-3.5-flash-lite";
const MAX_OUTPUT_TOKENS = 4096;
const TIMEOUT_MS = 12_000;

const { price, apiId } = getModel(INTAKE_MODEL_ID);

const costMicros = (inputTokens: number, outputTokens: number) =>
  Math.ceil(inputTokens * price.standard.input + outputTokens * price.standard.output);

/** Two characters per token is far denser than English text, so this overestimates on purpose. */
export function worstCaseMicros(description: string): number {
  const chars =
    INTAKE_SYSTEM_PROMPT.length + buildUserPrompt(description).length + JSON.stringify(GEMINI_RESPONSE_SCHEMA).length;
  return costMicros(Math.ceil(chars / 2), MAX_OUTPUT_TOKENS);
}

interface GeminiResponse {
  candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] } }[];
  usageMetadata?: { promptTokenCount?: number; candidatesTokenCount?: number; thoughtsTokenCount?: number };
}

export async function runIntake(
  db: Db,
  description: string,
  { apiKey = process.env.GEMINI_API_KEY, fetchImpl = fetch, timeoutMs = TIMEOUT_MS } = {},
): Promise<IntakeResponse> {
  if (!apiKey || process.env.AI_INTAKE === "off") return { ok: false, reason: "ai_off" };

  const reserved = worstCaseMicros(description);
  if (!(await reserveSpend(db, reserved))) return { ok: false, reason: "cap_reached" };

  let body: GeminiResponse;
  try {
    const base = process.env.GEMINI_BASE_URL ?? "https://generativelanguage.googleapis.com";
    const response = await fetchImpl(`${base}/v1beta/models/${apiId}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": apiKey },
      signal: AbortSignal.timeout(timeoutMs),
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: buildUserPrompt(description) }] }],
        generationConfig: {
          temperature: 0,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
          responseMimeType: "application/json",
          responseSchema: GEMINI_RESPONSE_SCHEMA,
        },
      }),
    });
    if (!response.ok) {
      console.error("intake: model returned", response.status);
      return { ok: false, reason: "unavailable" };
    }
    body = (await response.json()) as GeminiResponse;
  } catch (error) {
    const timedOut = error instanceof Error && error.name === "TimeoutError";
    console.error("intake:", timedOut ? "timed out" : "request failed");
    return { ok: false, reason: timedOut ? "timeout" : "unavailable" };
  }

  const usage = body.usageMetadata;
  if (usage?.promptTokenCount !== undefined) {
    const output = (usage.candidatesTokenCount ?? 0) + (usage.thoughtsTokenCount ?? 0);
    await settleSpend(db, reserved, costMicros(usage.promptTokenCount, output));
  }

  const text = (body.candidates?.[0]?.content?.parts ?? [])
    .filter((part) => !part.thought)
    .map((part) => part.text ?? "")
    .join("");
  const lines = parseIntake(text, description);
  return lines ? { ok: true, lines } : { ok: false, reason: "invalid" };
}
