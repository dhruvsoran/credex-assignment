import { describe, expect, it } from "vitest";
import { numbersIn, parseIntake } from "@/lib/intake/parse";

const TEXT = "Support bot on GPT-6.3 Astra, 40k chats a month, plus a nightly job that tags 20k tickets.";
const bot = {
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40_000,
  inputTokens: 5000,
  outputTokens: 300,
  taskType: "chat",
  quality: "good_enough",
  repeatedPrefixPct: 60,
  deferrablePct: 0,
  inferred: ["inputTokens", "outputTokens", "quality"],
};
const raw = (...lines: object[]) => JSON.stringify({ lines });

describe("parseIntake", () => {
  it("accepts valid output and turns it into form lines", () => {
    const lines = parseIntake(raw(bot), TEXT);
    expect(lines).toHaveLength(1);
    expect(lines?.[0]).toMatchObject({ id: "ai-1", modelId: "gpt-6.3-astra", alreadyCaching: false });
    expect(lines?.[0].inferred).not.toContain("modelId");
    expect(lines?.[0].inferred).not.toContain("requestsPerMonth");
  });

  it.each([
    ["text that isn't JSON", "Sure! Here is your workload:"],
    ["no lines", raw()],
    ["a model we don't sell", raw({ ...bot, modelId: "gpt-4" })],
    ["a negative volume", raw({ ...bot, requestsPerMonth: -5 })],
    ["a percentage over 100", raw({ ...bot, repeatedPrefixPct: 140 })],
    ["numbers sent as text", raw({ ...bot, inputTokens: "5000" })],
    ["a missing field", raw({ ...bot, taskType: undefined })],
    ["too many lines", raw(...Array(9).fill(bot))],
  ])("rejects %s", (_, output) => {
    expect(parseIntake(output, TEXT)).toBeNull();
  });

  it("marks made-up numbers as guesses even when the model claims they were stated", () => {
    const [line] = parseIntake(raw({ ...bot, requestsPerMonth: 90_000, inferred: [] }), TEXT) ?? [];
    expect(line.inferred).toEqual(expect.arrayContaining(["requestsPerMonth", "inputTokens", "outputTokens"]));
  });

  it("accepts a nightly volume turned into a month as stated", () => {
    const [line] = parseIntake(raw({ ...bot, requestsPerMonth: 600_000 }), TEXT) ?? [];
    expect(line.inferred).not.toContain("requestsPerMonth");
  });

  it("marks the model as a guess when its name isn't in the text", () => {
    const [line] = parseIntake(raw({ ...bot, inferred: [] }), "We use GPT-4 class models, 40k a month") ?? [];
    expect(line.inferred).toContain("modelId");
  });
});

describe("numbersIn", () => {
  it("reads the ways people write volumes", () => {
    expect(numbersIn("40k chats, 1.5 million rows, 200,000 tickets")).toEqual([40_000, 1_500_000, 200_000]);
  });
});
