/** Creates the tables. Safe to run again. Usage: DATABASE_URL=... npm run db:setup */
import { readFileSync } from "node:fs";
import postgres from "postgres";

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("Set DATABASE_URL first.");
  const sql = postgres(url, { max: 1 });
  await sql.unsafe(readFileSync("db/schema.sql", "utf8"));
  await sql.end();
  console.log("Tables are ready.");
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
