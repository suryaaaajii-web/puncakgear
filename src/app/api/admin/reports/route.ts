import { NextRequest, NextResponse } from "next/server";
import { ReportStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import {
  getCategoryBreakdown,
  getPublicStats,
  listReports,
} from "@/lib/report-queries";

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));

export async function GET(request: NextRequest) {
  try {
    const admin = await requireAdmin();
    const { searchParams } = new URL(request.url);
    const rawStatus = searchParams.get("status") ?? "ALL";
    const search = searchParams.get("search") ?? "";

    const status =
      rawStatus !== "ALL" && VALID_STATUSES.has(rawStatus)
        ? (rawStatus as ReportStatus)
        : "ALL";

    const [reports, stats, categoryBreakdown] = await Promise.all([
      listReports({
        status,
        search,
        currentUserId: admin.id,
        limit: 100,
      }),
      getPublicStats(),
      getCategoryBreakdown(),
    ]);

    return NextResponse.json({ reports, stats, categoryBreakdown });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Akses khusus Admin/Petugas" }, { status: 403 });
    }
    console.error("GET /api/admin/reports error:", error);
    return NextResponse.json(
      { error: "Gagal memuat data manajemen laporan" },
      { status: 500 }
    );
  }
}
