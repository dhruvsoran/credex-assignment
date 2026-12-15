import "server-only";
import { randomInt } from "node:crypto";
import { analyseWorkload } from "../engine/recommend";
import type { ReportResult, WorkloadLine } from "../engine/types";
import type { LeadInput } from "../workload-schema";
import type { Db } from "./db";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const newId = () => Array.from({ length: 12 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");

/**
 * Reports are public, and people put customer names in labels. So labels are replaced before
 * the report is stored, not when it is shown.
 */
export function stripPrivateText(result: ReportResult): ReportResult {
  return {
    ...result,
    lines: result.lines.map((r, i) => ({ ...r, line: { ...r.line, id: `line-${i + 1}`, label: "" } })),
  };
}

/** Recalculates on the server. Totals sent by a browser are never trusted. */
export async function createReport(db: Db, lines: WorkloadLine[], now = new Date()): Promise<string> {
  const result = stripPrivateText(analyseWorkload(lines, now));
  const id = newId();
  await db.query(
    // ::text::jsonb stops the postgres driver from JSON-encoding the string a second time.
    `insert into reports (id, result, monthly_savings, pricing_version) values ($1, $2::text::jsonb, $3::text::numeric, $4)`,
    [id, JSON.stringify(result), String(result.monthlySavings), result.pricingVersion],
  );
  return id;
}

export async function getReport(db: Db, id: string): Promise<ReportResult | null> {
  if (!/^[A-Za-z0-9]{12}$/.test(id)) return null;
  const [row] = await db.query<{ result: ReportResult }>(`select result from reports where id = $1`, [id]);
  return row?.result ?? null;
}

/** Returns false when this exact signup already exists, so we don't email people twice. */
export async function saveLead(db: Db, lead: LeadInput): Promise<boolean> {
  const rows = await db.query(
    `insert into leads (report_id, kind, email, company, role, spend_band) values ($1, $2, $3, $4, $5, $6)
     on conflict (report_id, email, kind) do nothing returning id`,
    [lead.reportId, lead.kind, lead.email.toLowerCase(), lead.company || null, lead.role || null, lead.spendBand ?? null],
  );
  return rows.length > 0;
}
