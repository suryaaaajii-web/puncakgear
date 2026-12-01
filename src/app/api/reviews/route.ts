import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const bookingId = String(body.bookingId ?? "").trim();
    const gearId = String(body.gearId ?? "").trim();
    const rating = Number(body.rating);
    const comment = String(body.comment ?? "").trim();

    if (!bookingId || !gearId) {
      return NextResponse.json(
        { error: "Data pesanan dan alat wajib diisi" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Rating harus berupa angka 1 sampai 5" },
        { status: 400 }
      );
    }

    if (comment.length < 3) {
      return NextResponse.json(
        { error: "Komentar ulasan minimal 3 karakter" },
        { status: 400 }
      );
    }

    const booking = await prisma.booking.findUnique({
      where: { id: bookingId },
      include: { items: true },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (booking.userId !== user.id) {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    if (booking.status !== BookingStatus.COMPLETED) {
      return NextResponse.json(
        { error: "Ulasan hanya dapat diberikan setelah pesanan Selesai" },
        { status: 400 }
      );
    }

    const containsGear = booking.items.some((item) => item.gearId === gearId);
    if (!containsGear) {
      return NextResponse.json(
        { error: "Alat tidak ditemukan dalam pesanan ini" },
        { status: 400 }
      );
    }

    const existing = await prisma.review.findUnique({
      where: {
        userId_gearId_bookingId: {
          userId: user.id,
          gearId,
          bookingId,
        },
      },
    });

    if (existing) {
      return NextResponse.json(
        { error: "Anda sudah memberikan ulasan untuk alat pada pesanan ini" },
        { status: 409 }
      );
    }

    const review = await prisma.review.create({
      data: {
        userId: user.id,
        gearId,
        bookingId,
        rating,
        comment,
      },
      include: {
        user: { select: { id: true, name: true } },
      },
    });

    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Gagal menyimpan ulasan" },
      { status: 500 }
    );
  }
}
