import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { MODELS } from "@/lib/catalog/pricing";
import { EVIDENCE, tierFor } from "@/lib/catalog/tiers";
import { PROVIDERS } from "@/lib/catalog/types";
import { pricingDoc, promptsDoc, tiersDoc } from "../scripts/generate-docs";

describe("catalogue", () => {
  it("covers every provider, with evidence recorded for every model", () => {
    for (const provider of Object.keys(PROVIDERS)) {
      expect(MODELS.filter((m) => m.provider === provider).length).toBeGreaterThanOrEqual(2);
    }
    for (const m of MODELS) expect(EVIDENCE[m.id], m.id).toBeDefined();
  });

  it("never charges more for traffic that can wait, or for a cached read", () => {
    for (const { id, price } of MODELS) {
      if (price.standard.cachedInput !== null) expect(price.standard.cachedInput, id).toBeLessThan(price.standard.input);
      if (price.deferred) expect(price.deferred.output, id).toBeLessThan(price.standard.output);
    }
  });

  it("caps models that make things up at Basic for grounded tasks", () => {
    expect(tierFor("groq-gpt-oss-120b", "rag")).toBe("basic");
    expect(tierFor("ministral-3-3b", "chat")).toBe("unrated");
  });

  it("matches the published price, tier and prompt documents", () => {
    expect(readFileSync("PRICING_SOURCES.md", "utf8")).toBe(pricingDoc());
    expect(readFileSync("MODEL_TIERS.md", "utf8")).toBe(tiersDoc());
    expect(readFileSync("PROMPTS.md", "utf8")).toBe(promptsDoc());
  });
});
