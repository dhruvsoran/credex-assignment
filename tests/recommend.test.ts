import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/catalog/pricing";
import { meets, REQUIRED_TIER, tierFor } from "@/lib/catalog/tiers";
import { QUALITY_LEVELS, TASK_TYPES, type Quality, type TaskType } from "@/lib/catalog/types";
import { analyseLine, analyseWorkload } from "@/lib/engine/recommend";
import { LEVERS } from "@/lib/engine/types";
import { line, NOW } from "./helpers";

const everyLever = line({
  modelId: "claude-opus-5.5",
  taskType: "code",
  inputTokens: 8000,
  outputTokens: 800,
  requestsPerMonth: 300_000,
  repeatedPrefixPct: 60,
  deferrablePct: 50,
});

describe("levers", () => {
  it("doesn't double-count: marginal savings add up to the drop in the bill", () => {
    const r = analyseLine(everyLever, NOW);
    const total = LEVERS.reduce((sum, lever) => sum + r.levers[lever], 0);
    expect(total).toBeCloseTo(r.currentCost - r.optimisedCost, 6);
    expect(r.optimisedCost).toBeGreaterThan(0);

    // Counted separately, the same levers claim more than the whole bill.
    const naive = LEVERS.reduce((sum, lever) => sum + r.standalone[lever], 0);
    expect(naive).toBeGreaterThan(total);
  });

  it("measures caching on the new model's prices, not on the model being replaced", () => {
    const r = analyseLine(everyLever, NOW);
    expect(r.recommendedModelId).not.toBe(everyLever.modelId);
    expect(r.levers.caching).toBeGreaterThan(0);
    expect(r.levers.caching).toBeLessThan(r.standalone.caching);
  });

  it("never reports a negative lever or a higher bill, for any model, task and quality", () => {
    for (const model of MODELS) {
      for (const taskType of Object.keys(TASK_TYPES) as TaskType[]) {
        for (const quality of Object.keys(QUALITY_LEVELS) as Quality[]) {
          for (const already of [false, true]) {
            const r = analyseLine(
              line({ modelId: model.id, taskType, quality, inputTokens: 9000, repeatedPrefixPct: 70, deferrablePct: 40, alreadyCaching: already, alreadyBatching: already }),
              NOW,
            );
            for (const lever of LEVERS) expect(r.levers[lever]).toBeGreaterThanOrEqual(-1e-9);
            expect(r.optimisedCost).toBeLessThanOrEqual(r.currentCost + 1e-9);
          }
        }
      }
    }
  });

  it("doesn't credit discounts the user already has", () => {
    const r = analyseLine({ ...everyLever, quality: "frontier", modelId: "gpt-6.2-sol", alreadyCaching: true, alreadyBatching: true }, NOW);
    expect(r.levers.caching).toBe(0);
    expect(r.levers.batch).toBe(0);
  });
});

describe("recommendations", () => {
  it("only recommends models that meet the required tier for the task", () => {
    for (const taskType of Object.keys(TASK_TYPES) as TaskType[]) {
      for (const quality of Object.keys(QUALITY_LEVELS) as Quality[]) {
        const r = analyseLine(line({ taskType, quality }), NOW);
        expect(meets(tierFor(r.recommendedModelId, taskType), REQUIRED_TIER[quality])).toBe(true);
        for (const o of r.options) expect(meets(o.tier as never, REQUIRED_TIER[quality])).toBe(true);
      }
    }
  });

  it("never routes traffic that must stay frontier", () => {
    expect(analyseLine(line({ quality: "frontier", requestsPerMonth: 5_000_000 }), NOW).routing).toBeNull();
  });

  it("shows the same cost in the options table as in the total when nothing is routed", () => {
    const r = analyseLine(line({ quality: "cheapest", deferrablePct: 100 }), NOW);
    expect(r.routing).toBeNull();
    expect(r.options.find((o) => o.isRecommended)?.monthlyCost).toBeCloseTo(r.optimisedCost, 6);
  });
});

describe("report", () => {
  it("says so when a setup is already lean", () => {
    const r = analyseWorkload([line({ modelId: "gpt-6-luna", taskType: "classification", quality: "cheapest" })], NOW);
    expect(r.verdict).toBe("lean");
    expect(r.monthlySavings).toBeLessThan(50);
    expect(r.lines[0].recommendedModelId).toBe("gpt-6-luna");
  });

  it("adds up lines and keeps Meterline's discount out of the headline", () => {
    const r = analyseWorkload([line(), line({ id: "t2", taskType: "classification" })], NOW);
    expect(r.monthlySavings).toBeCloseTo(r.lines[0].savings + r.lines[1].savings, 6);
    expect(r.annualSavings).toBeCloseTo(r.monthlySavings * 12, 6);
    expect(r.currentMonthly - r.optimisedMonthly).toBeCloseTo(r.monthlySavings, 6);
    expect(r.committedExtraMonthly).toBeCloseTo(r.optimisedMonthly * 0.2, 6);
  });

  it("rejects a model it doesn't know", () => {
    expect(() => analyseWorkload([line({ modelId: "gpt-4" })], NOW)).toThrow(/Unknown model/);
  });
});
