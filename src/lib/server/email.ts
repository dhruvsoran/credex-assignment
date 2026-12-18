import "server-only";
import type { ReportResult } from "../engine/types";
import { usd } from "../format";
import type { LeadInput } from "../workload-schema";

const NEXT_STEP: Record<LeadInput["kind"], string> = {
  report: "The prices behind it are from the day you ran it. Run it again if your volumes change.",
  call: "Someone from Meterline will reply to this address to set up your call.",
  price_alert: "We'll write again only when a price change would alter this result.",
};

export function reportEmail(result: ReportResult, url: string, kind: LeadInput["kind"]) {
  const lean = result.verdict === "lean";
  const subject = lean ? "Your LLM setup is already lean" : `Your Overspec report: ${usd(result.annualSavings)} a year`;
  const summary = lean
    ? `You spend about ${usd(result.currentMonthly)} a month, and we found no change worth making.`
    : `You spend about ${usd(result.currentMonthly)} a month. With the changes in your report that drops to ${usd(result.optimisedMonthly)}.`;
  const text = `${summary}\n\nYour report: ${url}\n\n${NEXT_STEP[kind]}\n\nAnyone with the link can open the report. It shows models, volumes and savings, never your email or company.`;
  const html = text
    .split("\n\n")
    .map((p) => `<p>${p.replace(url, `<a href="${url}">${url}</a>`)}</p>`)
    .join("");
  return { subject, text, html };
}

/** Returns false instead of throwing. A failed email must not lose the signup. */
/** True when the keys needed to send email are set. */
export const emailIsOn = () => Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);

export async function sendEmail(
  to: string,
  email: ReturnType<typeof reportEmail>,
  fetchImpl: typeof fetch = fetch,
): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return false;
  try {
    const response = await fetchImpl("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({ from, to: [to], ...email }),
    });
    if (!response.ok) console.error("email: provider returned", response.status);
    return response.ok;
  } catch {
    console.error("email: request failed");
    return false;
  }
}
