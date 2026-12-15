import { beforeEach, describe, expect, it, vi } from "vitest";
import { connectLocal, type Db } from "@/lib/server/db";
import { reportEmail } from "@/lib/server/email";
import { runIntake, worstCaseMicros } from "@/lib/server/intake";
import { allow, dailyCapMicros, reserveSpend, settleSpend } from "@/lib/server/limits";
import { createReport, getReport, saveLead } from "@/lib/server/reports";
import { line, NOW } from "./helpers";

// Real Postgres, compiled to WebAssembly. A fresh one for every test.
let db: Db;
beforeEach(async () => {
  db = await connectLocal();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

const TEXT = "Support bot on GPT-6.3 Astra, 40k chats a month";
const spent = async () => Number((await db.query<{ micros: string }>("select micros from llm_spend"))[0]?.micros ?? 0);

const answer = (text: string) =>
  vi.fn(async () =>
    Response.json({
      candidates: [{ content: { parts: [{ text }] } }],
      usageMetadata: { promptTokenCount: 1000, candidatesTokenCount: 200, thoughtsTokenCount: 100 },
    }),
  ) as unknown as typeof fetch;

describe("daily spend cap", () => {
  it("stops at the cap even when calls arrive together", async () => {
    const results = await Promise.all(Array.from({ length: 10 }, () => reserveSpend(db, 300, 1000)));
    expect(results.filter(Boolean)).toHaveLength(3);
    expect(await spent()).toBe(900);
  });

  it("gives back what a call didn't use", async () => {
    await reserveSpend(db, 900, 1000);
    expect(await reserveSpend(db, 200, 1000)).toBe(false);
    await settleSpend(db, 900, 100);
    expect(await reserveSpend(db, 200, 1000)).toBe(true);
  });

  it("can't be raised above $5 from the environment", () => {
    expect(dailyCapMicros("500")).toBe(5_000_000);
    expect(dailyCapMicros("not a number")).toBe(2_000_000);
  });
});

describe("runIntake", () => {
  it("doesn't call the model without a key", async () => {
    const fetchImpl = answer("{}");
    expect(await runIntake(db, TEXT, { apiKey: "", fetchImpl })).toEqual({ ok: false, reason: "ai_off" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("falls back when the model returns something that fails the schema", async () => {
    const result = await runIntake(db, TEXT, { apiKey: "k", fetchImpl: answer('{"lines":[{"modelId":"gpt-4"}]}') });
    expect(result).toEqual({ ok: false, reason: "invalid" });
  });

  it("falls back when the model takes too long", async () => {
    const fetchImpl = ((_url: string, init: RequestInit) =>
      new Promise((_, reject) => init.signal?.addEventListener("abort", () => reject(init.signal?.reason)))) as typeof fetch;
    expect(await runIntake(db, TEXT, { apiKey: "k", fetchImpl, timeoutMs: 20 })).toEqual({ ok: false, reason: "timeout" });
  });

  it("records the real cost, thinking tokens included", async () => {
    await runIntake(db, TEXT, { apiKey: "k", fetchImpl: answer("{}") });
    // 1,000 x $0.30 + 300 x $2.50 per 1M
    expect(await spent()).toBe(1050);
    expect(worstCaseMicros(TEXT)).toBeGreaterThan(1050);
  });
});

describe("rate limit", () => {
  it("blocks one visitor without blocking another", async () => {
    const rule = { name: "t", max: 2, windowSeconds: 3600 };
    expect(await allow(db, "a", rule)).toBe(true);
    expect(await allow(db, "a", rule)).toBe(true);
    expect(await allow(db, "a", rule)).toBe(false);
    expect(await allow(db, "b", rule)).toBe(true);
  });
});

describe("reports and leads", () => {
  it("stores a report without the workload's name", async () => {
    const id = await createReport(db, [line({ label: "Acme Corp support" })], NOW);
    const report = await getReport(db, id);
    expect(report?.currentMonthly).toBeCloseTo(3600, 6);
    expect(JSON.stringify(report)).not.toContain("Acme");
  });

  it("keeps contact details out of the report and ignores repeat signups", async () => {
    const reportId = await createReport(db, [line()], NOW);
    const lead = { reportId, kind: "report" as const, email: "Sam@Example.com", company: "Acme" };
    expect(await saveLead(db, lead)).toBe(true);
    expect(await saveLead(db, lead)).toBe(false);
    const stored = JSON.stringify(await getReport(db, reportId));
    expect(stored).not.toContain("example.com");
    expect(stored).not.toContain("Acme");
  });

  it("returns nothing for an id that doesn't exist or isn't an id", async () => {
    expect(await getReport(db, "AAAAAAAAAAAA")).toBeNull();
    expect(await getReport(db, "' or 1=1 --")).toBeNull();
  });

  it("puts the report link in the email", async () => {
    const report = await getReport(db, await createReport(db, [line()], NOW));
    const email = reportEmail(report!, "https://example.com/r/abc", "report");
    expect(email.text).toContain("https://example.com/r/abc");
    expect(email.subject).toMatch(/\$\d/);
  });
});
