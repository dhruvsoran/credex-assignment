import "server-only";
import { createHash } from "node:crypto";
import type { Db } from "./db";

export interface RateRule {
  name: string;
  max: number;
  windowSeconds: number;
}

export const RATE_RULES = {
  intakeHourly: { name: "intake-h", max: 10, windowSeconds: 3600 },
  intakeDaily: { name: "intake-d", max: 30, windowSeconds: 86_400 },
  report: { name: "report-h", max: 30, windowSeconds: 3600 },
  lead: { name: "lead-h", max: 5, windowSeconds: 3600 },
} satisfies Record<string, RateRule>;

/** We never store raw IP addresses, only a salted hash. */
export function clientKey(headers: Headers): string {
  const ip = headers.get("x-real-ip") ?? headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  // The database address is already secret, so it stands in when no salt has been set.
  const salt = process.env.IP_HASH_SALT || process.env.DATABASE_URL || process.env.POSTGRES_URL || "local";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 24);
}

/** Fixed-window counter. One atomic statement, so parallel requests can't slip past. */
export async function allow(db: Db, client: string, ...rules: RateRule[]): Promise<boolean> {
  for (const rule of rules) {
    const [row] = await db.query<{ hits: number }>(
      `insert into rate_limits (key, window_start)
       values ($1, to_timestamp(floor(extract(epoch from now()) / $2::int) * $2::int))
       on conflict (key, window_start) do update set hits = rate_limits.hits + 1
       returning hits`,
      [`${rule.name}:${client}`, rule.windowSeconds],
    );
    if (Number(row.hits) > rule.max) return false;
  }
  return true;
}

/** The brief's ceiling. A higher value in the environment is ignored. */
const ABSOLUTE_DAILY_CAP_USD = 5;
const DEFAULT_DAILY_CAP_USD = 2;

export function dailyCapMicros(setting = process.env.LLM_DAILY_CAP_USD): number {
  const parsed = setting ? Number(setting) : DEFAULT_DAILY_CAP_USD;
  const usd = Number.isFinite(parsed) && parsed >= 0 ? parsed : DEFAULT_DAILY_CAP_USD;
  return Math.round(Math.min(usd, ABSOLUTE_DAILY_CAP_USD) * 1_000_000);
}

const TODAY = "(now() at time zone 'utc')::date";

/**
 * Sets aside the worst-case cost of a call before making it. Returns false when that could push
 * today's total over the cap. Counting afterwards would let simultaneous calls overshoot.
 */
export async function reserveSpend(db: Db, micros: number, capMicros = dailyCapMicros()): Promise<boolean> {
  if (micros > capMicros) return false;
  const rows = await db.query(
    `insert into llm_spend (day, micros) values (${TODAY}, $1::bigint)
     on conflict (day) do update set micros = llm_spend.micros + excluded.micros
     where llm_spend.micros + excluded.micros <= $2::bigint
     returning micros`,
    [micros, capMicros],
  );
  return rows.length > 0;
}

/** Swaps the reservation for the real cost. Skipped when a call fails, as we may still be billed. */
export async function settleSpend(db: Db, reservedMicros: number, actualMicros: number): Promise<void> {
  await db.query(`update llm_spend set micros = greatest(0, micros + $1::bigint) where day = ${TODAY}`, [
    actualMicros - reservedMicros,
  ]);
}
