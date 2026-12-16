/**
 * Creates the tables. Safe to run again. Usage: DATABASE_URL=... npm run db:setup
 * Vercel runs it before every build with --if-configured, which skips it when there is no database.
 */
import { readFileSync } from "node:fs";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) {
    if (process.argv.includes("--if-configured")) {
      console.log("No database is configured, so no tables were created.");
      return;
    }
    throw new Error("Set DATABASE_URL first.");
  }
  // "already exists" notices are expected on every run after the first.
  const sql = postgres(url, { max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
  try {
    await sql.unsafe(readFileSync("db/schema.sql", "utf8"));
  } finally {
    await sql.end();
  }
  console.log("Tables are ready.");
}

main().catch((error) => {
  console.error("Could not create the tables:", error.message);
  process.exit(1);
});
