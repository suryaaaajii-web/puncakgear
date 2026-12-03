import { NextRequest, NextResponse } from "next/server";
import { ReportStatus } from "@prisma/client";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const VALID_STATUSES = new Set<string>(Object.values(ReportStatus));

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();

    const status = String(body.status ?? "");
    const note = String(body.note ?? "").trim();
    const resolvedPhotoUrl =
      typeof body.resolvedPhotoUrl === "string"
        ? body.resolvedPhotoUrl.trim()
        : undefined;

    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Status tindak lanjut tidak valid" },
        { status: 400 }
      );
    }

    if (note.length < 5 || note.length > 2000) {
      return NextResponse.json(
        { error: "Tanggapan resmi petugas wajib diisi (minimal 5 karakter)" },
        { status: 400 }
      );
    }

    if (resolvedPhotoUrl && resolvedPhotoUrl.length > 0) {
      const isValidDataImage =
        resolvedPhotoUrl.startsWith("data:image/jpeg;base64,") ||
        resolvedPhotoUrl.startsWith("data:image/png;base64,") ||
        resolvedPhotoUrl.startsWith("data:image/webp;base64,") ||
        resolvedPhotoUrl.startsWith("/images/reports/");
      if (!isValidDataImage) {
        return NextResponse.json(
          { error: "Format foto bukti perbaikan tidak valid" },
          { status: 400 }
        );
      }
      if (resolvedPhotoUrl.length > 1_800_000) {
        return NextResponse.json(
          { error: "Ukuran foto bukti perbaikan terlalu besar" },
          { status: 400 }
        );
      }
    }

    const existing = await prisma.report.findUnique({
      where: { id },
      select: { id: true, resolvedPhotoUrl: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 }
      );
    }

    const updated = await prisma.$transaction(async (tx) => {
      const report = await tx.report.update({
        where: { id },
        data: {
          status: status as ReportStatus,
          ...(resolvedPhotoUrl !== undefined
            ? { resolvedPhotoUrl: resolvedPhotoUrl || null }
            : {}),
        },
        select: {
          id: true,
          ticketCode: true,
          status: true,
          resolvedPhotoUrl: true,
          updatedAt: true,
        },
      });

      await tx.statusLog.create({
        data: {
          reportId: id,
          status: status as ReportStatus,
          note,
          updatedBy: admin.name,
        },
      });

      return report;
    });

    return NextResponse.json({ report: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Akses khusus Admin/Petugas" }, { status: 403 });
    }
    console.error("PATCH /api/admin/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status laporan" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    const existing = await prisma.report.findUnique({
      where: { id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 }
      );
    }

    await prisma.report.delete({ where: { id } });
    return NextResponse.json({ message: "Laporan berhasil dihapus" });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Akses khusus Admin/Petugas" }, { status: 403 });
    }
    console.error("DELETE /api/admin/reports/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus laporan" },
      { status: 500 }
    );
  }
}
