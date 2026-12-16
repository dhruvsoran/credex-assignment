import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";

export interface Db {
  query<T>(text: string, params?: unknown[]): Promise<T[]>;
}

async function connectPostgres(url: string): Promise<Db> {
  const { default: postgres } = await import("postgres");
  // One connection per serverless instance. `prepare: false` works behind Neon's pooler.
  const sql = postgres(url, { max: 1, prepare: false, idle_timeout: 20, connect_timeout: 5 });
  return {
    query: async <T>(text: string, params: unknown[] = []) =>
      (await sql.unsafe(text, params as never[])) as unknown as T[],
  };
}

/** Postgres compiled to WebAssembly, so the app runs locally with no setup. Never used in production. */
export async function connectLocal(dataDir?: string): Promise<Db> {
  const { PGlite } = await import("@electric-sql/pglite");
  const pg = dataDir ? new PGlite(dataDir) : new PGlite();
  await pg.exec(await readFile(path.join(process.cwd(), "db/schema.sql"), "utf8"));
  return { query: async <T>(text: string, params: unknown[] = []) => (await pg.query<T>(text, params)).rows };
}

const globalForDb = globalThis as unknown as { overspecDb?: Promise<Db> };

export function getDb(): Promise<Db> {
  if (!globalForDb.overspecDb) {
    // Vercel's Neon integration sets both names. Other hosts usually set only the first.
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (url) globalForDb.overspecDb = connectPostgres(url);
    else if (process.env.NODE_ENV !== "production" || process.env.LOCAL_DB === "1") globalForDb.overspecDb = connectLocal();
    else return Promise.reject(new Error("DATABASE_URL is not set"));
  }
  return globalForDb.overspecDb;
}
