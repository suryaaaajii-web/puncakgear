import { NextRequest, NextResponse } from "next/server";
import { requireAuth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();
    const content = String(body.content ?? "").trim();

    if (content.length < 2 || content.length > 1000) {
      return NextResponse.json(
        { error: "Komentar harus antara 2 hingga 1000 karakter" },
        { status: 400 }
      );
    }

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

    const created = await prisma.comment.create({
      data: {
        reportId: report.id,
        userId: user.id,
        content,
      },
      include: {
        user: { select: { name: true, role: true } },
      },
    });

    return NextResponse.json(
      {
        comment: {
          id: created.id,
          content: created.content,
          authorName: created.user.name,
          authorRole: created.user.role,
          createdAt: created.createdAt.toISOString(),
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Silakan masuk untuk menambahkan komentar" },
        { status: 401 }
      );
    }
    console.error("POST /api/reports/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Gagal mengirim komentar" },
      { status: 500 }
    );
  }
}
