import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { allow, clientKey, RATE_RULES } from "@/lib/server/limits";
import { createReport } from "@/lib/server/reports";
import { createReportSchema } from "@/lib/workload-schema";

export async function POST(request: Request) {
  const body = createReportSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  try {
    const db = await getDb();
    if (!(await allow(db, clientKey(request.headers), RATE_RULES.report))) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    return NextResponse.json({ id: await createReport(db, body.data.lines) }, { status: 201 });
  } catch (error) {
    console.error("reports: could not save", error instanceof Error ? error.message : "");
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
