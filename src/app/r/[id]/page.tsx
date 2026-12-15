import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ReportActions } from "@/components/ReportActions";
import { Results } from "@/components/Results";
import { ShareBar } from "@/components/ShareBar";
import { usd } from "@/lib/format";
import { getDb } from "@/lib/server/db";
import { getReport } from "@/lib/server/reports";
import { siteUrl } from "@/lib/site";

type Params = { params: Promise<{ id: string }> };

const loadReport = cache(async (id: string) => getReport(await getDb(), id));

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) return { title: "Report not found" };
  const title =
    report.verdict === "lean"
      ? "This LLM setup is already lean"
      : `This LLM bill could drop by ${usd(report.annualSavings)} a year`;
  const description = `${usd(report.currentMonthly)} a month today, ${usd(report.optimisedMonthly)} after the changes. See which models and discounts get there, then check your own.`;
  return {
    title,
    description,
    alternates: { canonical: `/r/${id}` },
    // People share these on purpose. They shouldn't turn up in search results by accident.
    robots: { index: false },
    openGraph: { title, description, url: `/r/${id}`, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: Params) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();
  const text =
    report.verdict === "lean"
      ? "Overspec checked our LLM setup and found nothing worth changing."
      : `Our LLM bill could drop ${Math.round(report.savingsPct)}%, about ${usd(report.annualSavings)} a year.`;
  return (
    <>
      <Results result={report} share={<ShareBar url={`${siteUrl()}/r/${id}`} text={text} />} />
      <ReportActions
        reportId={id}
        verdict={report.verdict}
        savings={usd(report.monthlySavings)}
        committedExtra={usd(report.committedExtraMonthly)}
      />
    </>
  );
}
