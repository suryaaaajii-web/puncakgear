import React from "react";
import { getSessionUser } from "@/lib/auth";
import { getReportDetail } from "@/lib/report-queries";
import { TrackTicketClient } from "@/components/TrackTicketClient";

export const dynamic = "force-dynamic";

export default async function LacakPage({
  searchParams,
}: {
  searchParams: Promise<{ kode?: string }>;
}) {
  const resolved = await searchParams;
  const kode = typeof resolved.kode === "string" ? resolved.kode.trim() : "";

  const sessionUser = await getSessionUser();
  const initialReport = kode
    ? await getReportDetail(kode, sessionUser?.id ?? null)
    : null;

  return (
    <TrackTicketClient
      key={kode}
      initialCode={kode}
      initialReport={initialReport}
    />
  );
}
