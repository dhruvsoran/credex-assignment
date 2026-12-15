import { NextResponse } from "next/server";
import { z } from "zod";
import type { IntakeResponse } from "@/lib/intake/types";
import { LIMITS } from "@/lib/limits";
import { getDb } from "@/lib/server/db";
import { runIntake } from "@/lib/server/intake";
import { allow, clientKey, RATE_RULES } from "@/lib/server/limits";

export const maxDuration = 20;

const bodySchema = z.object({ description: z.string().trim().min(10).max(LIMITS.descriptionChars) });

const reply = (body: IntakeResponse, status = 200) => NextResponse.json(body, { status });

export async function POST(request: Request) {
  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return reply({ ok: false, reason: "invalid" }, 400);
  try {
    const db = await getDb();
    const allowed = await allow(db, clientKey(request.headers), RATE_RULES.intakeHourly, RATE_RULES.intakeDaily);
    if (!allowed) return reply({ ok: false, reason: "rate_limited" }, 429);
    return reply(await runIntake(db, body.data.description));
  } catch (error) {
    // Without the database we can't enforce the spend cap, so the model is not called.
    console.error("intake: storage unavailable", error instanceof Error ? error.message : "");
    return reply({ ok: false, reason: "ai_off" }, 503);
  }
}
