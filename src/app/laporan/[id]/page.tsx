import React from "react";
import { notFound } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { getReportDetail } from "@/lib/report-queries";
import { ReportDetailClient } from "@/components/ReportDetailClient";

export const dynamic = "force-dynamic";

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const sessionUser = await getSessionUser();
  const report = await getReportDetail(id, sessionUser?.id ?? null);

  if (!report) {
    notFound();
  }

  return <ReportDetailClient initialReport={report} />;
}
