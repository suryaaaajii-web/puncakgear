import { NextRequest, NextResponse } from "next/server";
import { Category, ReportStatus, Urgency } from "@prisma/client";
import { getSessionUser, requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getPublicStats, listReports } from "@/lib/report-queries";

const VALID_CATEGORIES = new Set<string>(Object.values(Category));
const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));
const VALID_URGENCIES = new Set<string>(Object.values(Urgency));

async function generateNextTicketCode(): Promise<string> {
  const year = new Date().getFullYear();
  const prefix = `RT-${year}-`;

  const existing = await prisma.report.findMany({
    where: { ticketCode: { startsWith: prefix } },
    select: { ticketCode: true },
    orderBy: { ticketCode: "desc" },
    take: 50,
  });

  let maxNum = 0;
  for (const row of existing) {
    const suffix = row.ticketCode.slice(prefix.length);
    const parsed = parseInt(suffix, 10);
    if (!Number.isNaN(parsed) && parsed > maxNum) {
      maxNum = parsed;
    }
  }

  const nextNum = String(maxNum + 1).padStart(3, "0");
  return `${prefix}${nextNum}`;
}

export async function GET(request: NextRequest) {
  try {
    const sessionUser = await getSessionUser();
    const { searchParams } = new URL(request.url);

    const rawCategory = searchParams.get("category") ?? "ALL";
    const rawStatus = searchParams.get("status") ?? "ALL";
    const search = searchParams.get("search") ?? "";
    const sort = searchParams.get("sort") === "most_upvoted" ? "most_upvoted" : "latest";
    const mine = searchParams.get("mine") === "1";

    if (mine && !sessionUser) {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }

    const category =
      rawCategory !== "ALL" && VALID_CATEGORIES.has(rawCategory)
        ? (rawCategory as Category)
        : "ALL";
    const status =
      rawStatus !== "ALL" && VALID_STATUSES.has(rawStatus)
        ? (rawStatus as ReportStatus)
        : "ALL";

    const [reports, stats] = await Promise.all([
      listReports({
        category,
        status,
        search,
        sort,
        userIdFilter: mine && sessionUser ? sessionUser.id : undefined,
        currentUserId: sessionUser?.id ?? null,
      }),
      getPublicStats(),
    ]);

    return NextResponse.json({ reports, stats });
  } catch (error) {
    console.error("GET /api/reports error:", error);
    return NextResponse.json(
      { error: "Gagal memuat daftar laporan" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim();
    const category = String(body.category ?? "");
    const location = String(body.location ?? "").trim();
    const urgency = String(body.urgency ?? "SEDANG");
    const isAnonymous = Boolean(body.isAnonymous);
    const photoUrl = String(body.photoUrl ?? "").trim();

    if (title.length < 5 || title.length > 150) {
      return NextResponse.json(
        { error: "Judul laporan harus antara 5 hingga 150 karakter" },
        { status: 400 }
      );
    }

    if (!VALID_CATEGORIES.has(category)) {
      return NextResponse.json(
        { error: "Kategori fasilitas tidak valid" },
        { status: 400 }
      );
    }

    if (location.length < 4 || location.length > 200) {
      return NextResponse.json(
        { error: "Lokasi spesifik wajib diisi (minimal 4 karakter)" },
        { status: 400 }
      );
    }

    if (!VALID_URGENCIES.has(urgency)) {
      return NextResponse.json(
        { error: "Tingkat urgensi tidak valid" },
        { status: 400 }
      );
    }

    if (description.length < 15 || description.length > 3000) {
      return NextResponse.json(
        { error: "Deskripsi kronologi minimal 15 karakter" },
        { status: 400 }
      );
    }

    const isValidDataImage =
      photoUrl.startsWith("data:image/jpeg;base64,") ||
      photoUrl.startsWith("data:image/png;base64,") ||
      photoUrl.startsWith("data:image/webp;base64,");

    if (!isValidDataImage) {
      return NextResponse.json(
        { error: "Foto bukti wajib diunggah (format gambar terkompresi)" },
        { status: 400 }
      );
    }

    if (photoUrl.length > 1_800_000) {
      return NextResponse.json(
        { error: "Ukuran foto terlalu besar setelah kompresi. Gunakan gambar lain." },
        { status: 400 }
      );
    }

    let createdReport = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      const ticketCode = await generateNextTicketCode();
      try {
        createdReport = await prisma.report.create({
          data: {
            ticketCode,
            title,
            description,
            category: category as Category,
            location,
            urgency: urgency as Urgency,
            status: "MENUNGGU",
            photoUrl,
            isAnonymous,
            userId: user.id,
            statusLogs: {
              create: {
                status: "MENUNGGU",
                note: "Laporan berhasil diterima oleh sistem ReporTrack dan menunggu verifikasi petugas.",
                updatedBy: "Sistem ReporTrack",
              },
            },
          },
          select: {
            id: true,
            ticketCode: true,
            title: true,
            status: true,
            createdAt: true,
          },
        });
        break;
      } catch (err: unknown) {
        const isUniqueViolation =
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code?: string }).code === "P2002";
        if (!isUniqueViolation || attempt === 2) {
          throw err;
        }
      }
    }

    return NextResponse.json({ report: createdReport }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Anda harus masuk terlebih dahulu untuk membuat laporan" },
        { status: 401 }
      );
    }
    console.error("POST /api/reports error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan saat menyimpan laporan" },
      { status: 500 }
    );
  }
}
