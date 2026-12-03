import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const report = await prisma.report.findFirst({
      where: {
        OR: [{ id }, { ticketCode: { equals: id, mode: "insensitive" } }],
      },
      select: { id: true },
    });

    if (!report) {
      return NextResponse.json(
        { error: "Laporan tidak ditemukan" },
        { status: 404 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const existing = await tx.upvote.findUnique({
        where: {
          reportId_userId: {
            reportId: report.id,
            userId: user.id,
          },
        },
      });

      if (existing) {
        await tx.upvote.delete({
          where: { id: existing.id },
        });
        const updated = await tx.report.update({
          where: { id: report.id },
          data: { upvoteCount: { decrement: 1 } },
          select: { upvoteCount: true },
        });
        return {
          upvoted: false,
          upvoteCount: Math.max(0, updated.upvoteCount),
        };
      } else {
        await tx.upvote.create({
          data: {
            reportId: report.id,
            userId: user.id,
          },
        });
        const updated = await tx.report.update({
          where: { id: report.id },
          data: { upvoteCount: { increment: 1 } },
          select: { upvoteCount: true },
        });
        return {
          upvoted: true,
          upvoteCount: updated.upvoteCount,
        };
      }
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Silakan masuk untuk mendukung laporan ini" },
        { status: 401 }
      );
    }
    console.error("POST /api/reports/[id]/upvote error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui dukungan laporan" },
      { status: 500 }
    );
  }
}
