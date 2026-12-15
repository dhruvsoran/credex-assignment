import { usd } from "@/lib/format";
import { getDb } from "@/lib/server/db";
import { OG_SIZE, renderOgImage } from "@/lib/server/og";
import { getReport } from "@/lib/server/reports";

export const alt = "Monthly LLM spend today and after the suggested changes";
export const size = OG_SIZE;
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(await getDb(), id);
  if (!report) return new Response("Not found", { status: 404 });
  return renderOgImage({
    headline:
      report.verdict === "lean"
        ? "This LLM setup is already lean"
        : `This LLM bill could drop by ${usd(report.annualSavings)} a year`,
    today: report.currentMonthly,
    after: report.optimisedMonthly,
  });
}
