import { describe, expect, it } from "vitest";
import { inr, usd } from "@/lib/format";

describe("money formatting", () => {
  it("shows rupees grouped the Indian way, rounded to the nearest hundred", () => {
    expect(inr(2080)).toBe("₹1,97,600");
    expect(inr(105.26)).toBe("₹10,000");
    expect(inr(0.2)).toBe("₹0");
  });

  it("shows cents only on small dollar amounts", () => {
    expect(usd(7.54)).toBe("$7.54");
    expect(usd(24508.4)).toBe("$24,508");
  });
});
