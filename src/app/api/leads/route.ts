import { NextResponse } from "next/server";
import { getDb } from "@/lib/server/db";
import { emailIsOn, reportEmail, sendEmail } from "@/lib/server/email";
import { allow, clientKey, RATE_RULES } from "@/lib/server/limits";
import { getReport, saveLead } from "@/lib/server/reports";
import { siteUrl } from "@/lib/site";
import { leadSchema } from "@/lib/workload-schema";

export async function POST(request: Request) {
  const body = leadSchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const lead = body.data;
  // Tell bots it worked, so they have no reason to adapt.
  if (lead.website) return NextResponse.json({ emailed: true });

  try {
    const db = await getDb();
    if (!(await allow(db, clientKey(request.headers), RATE_RULES.lead))) {
      return NextResponse.json({ error: "rate_limited" }, { status: 429 });
    }
    const report = await getReport(db, lead.reportId);
    if (!report) return NextResponse.json({ error: "not_found" }, { status: 404 });

    const isNew = await saveLead(db, lead);
    if (!isNew) return NextResponse.json({ emailed: false, duplicate: true });
    if (!emailIsOn()) return NextResponse.json({ emailed: false, emailOff: true });
    const emailed = await sendEmail(
      lead.email,
      reportEmail(report, `${siteUrl()}/r/${lead.reportId}`, lead.kind),
    );
    return NextResponse.json({ emailed });
  } catch (error) {
    console.error("leads: could not save", error instanceof Error ? error.message : "");
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
