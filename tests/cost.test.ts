import { describe, expect, it } from "vitest";
import { cacheHitRate, planCost, type Plan } from "@/lib/engine/cost";
import { line, NOW } from "./helpers";

const plan = (overrides: Partial<Plan> = {}): Plan => ({
  modelId: "gpt-6.3-astra",
  routing: null,
  useCaching: false,
  useBatch: false,
  ...overrides,
});

describe("planCost", () => {
  it("matches a bill worked out by hand", () => {
    // 100k x (2,000 x $8 + 500 x $40) / 1M = $1,600 + $2,000
    expect(planCost(line(), plan(), NOW)).toBeCloseTo(3600, 6);
  });

  it("charges batch rates only on the share that can wait", () => {
    // 40% of $3,600 at half price
    const cost = planCost(line({ deferrablePct: 40 }), plan({ useBatch: true }), NOW);
    expect(cost).toBeCloseTo(3600 * 0.6 + 3600 * 0.4 * 0.5, 6);
  });

  it("prices cached input from hits and writes", () => {
    const workload = line({ requestsPerMonth: 1_000_000, inputTokens: 10_000, outputTokens: 0, repeatedPrefixPct: 80 });
    // Busy enough for the 95% ceiling. Prefix: 0.95 x $0.40 + 0.05 x $10 = $0.88 per 1M.
    expect(planCost(workload, plan({ useCaching: true }), NOW)).toBeCloseTo(2000 * 8 + 8000 * 0.88, 4);
  });

  it("gives no caching credit below the provider's minimum prefix", () => {
    const workload = line({ inputTokens: 2000, repeatedPrefixPct: 50 });
    expect(planCost(workload, plan({ useCaching: true }), NOW)).toBe(planCost(workload, plan(), NOW));
  });

  it("gives almost no caching credit to workloads too quiet to keep a cache warm", () => {
    expect(cacheHitRate(100, 5)).toBeLessThan(0.02);
    const quiet = line({ requestsPerMonth: 100, inputTokens: 10_000, repeatedPrefixPct: 90 });
    expect(planCost(quiet, plan({ useCaching: true }), NOW)).toBe(planCost(quiet, plan(), NOW));
  });

  it("uses long-context rates above the threshold", () => {
    const workload = line({ modelId: "claude-haiku-5.5", requestsPerMonth: 1000, inputTokens: 150_000, outputTokens: 1000 });
    expect(planCost(workload, plan({ modelId: "claude-haiku-5.5" }), NOW)).toBeCloseTo(150 * 0.5 + 2.5, 6);
  });

  it("costs a new model with more output, and extra tokens when moving to Claude", () => {
    const cost = planCost(line(), plan({ modelId: "claude-haiku-5.5" }), NOW);
    expect(cost).toBeCloseTo(100_000 * (2000 * 1.3 * 0.1 + 500 * 1.3 * 1.5 * 0.5) / 1e6, 6);
  });

  it("uses today's price for the current model and the later price for a new one", () => {
    const onFlash = line({ modelId: "gemini-3.8-flash", outputTokens: 0 });
    const p = plan({ modelId: "gemini-3.8-flash" });
    expect(planCost(onFlash, p, NOW)).toBeCloseTo(200 * 0.75, 6);
    expect(planCost(line({ outputTokens: 0 }), p, NOW)).toBeCloseTo(200 * 1.5, 6);
    expect(planCost(onFlash, p, new Date("2027-01-02"))).toBeCloseTo(200 * 1.5, 6);
  });

  it("doesn't stack Groq's cache and batch discounts", () => {
    const workload = line({ modelId: "groq-gpt-oss-120b", inputTokens: 4000, repeatedPrefixPct: 100, deferrablePct: 100, outputTokens: 0, requestsPerMonth: 1000 });
    const cost = planCost(workload, plan({ modelId: "groq-gpt-oss-120b", useCaching: true, useBatch: true }), NOW);
    expect(cost).toBeGreaterThanOrEqual(4 * 0.165 - 1e-9);
  });
});
