import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getReportDetail } from "@/lib/report-queries";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const sessionUser = await getSessionUser();
    const report = await getReportDetail(id, sessionUser?.id ?? null);

    if (!report) {
      return NextResponse.json(
        { error: "Laporan atau kode tiket tidak ditemukan" },
        { status: 404 }
      );
    }

    return NextResponse.json({ report });
  } catch (error) {
    console.error("GET /api/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail laporan" },
      { status: 500 }
    );
  }
}
