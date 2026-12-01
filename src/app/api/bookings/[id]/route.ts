import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;

    const booking = await prisma.booking.findFirst({
      where: {
        OR: [{ id }, { bookingCode: id }],
      },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        items: {
          include: {
            gear: {
              select: {
                id: true,
                name: true,
                slug: true,
                brand: true,
                category: true,
                imageUrl: true,
              },
            },
          },
        },
        reviews: true,
      },
    });

    if (!booking) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (booking.userId !== user.id && user.role !== "ADMIN") {
      return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
    }

    return NextResponse.json({ booking });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    console.error("GET /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil detail pesanan" },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const user = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();
    const targetStatus = String(body.status ?? "").trim() as BookingStatus;

    if (!Object.values(BookingStatus).includes(targetStatus)) {
      return NextResponse.json(
        { error: "Status pesanan tidak valid" },
        { status: 400 }
      );
    }

    const existing = await prisma.booking.findFirst({
      where: { OR: [{ id }, { bookingCode: id }] },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pesanan tidak ditemukan" },
        { status: 404 }
      );
    }

    if (user.role !== "ADMIN") {
      if (existing.userId !== user.id) {
        return NextResponse.json({ error: "Akses ditolak" }, { status: 403 });
      }
      if (targetStatus !== BookingStatus.CANCELLED) {
        return NextResponse.json(
          { error: "Penyewa hanya dapat membatalkan pesanan" },
          { status: 403 }
        );
      }
      if (existing.status !== BookingStatus.PENDING) {
        return NextResponse.json(
          {
            error:
              "Pesanan hanya dapat dibatalkan saat status masih Menunggu Konfirmasi (Pending).",
          },
          { status: 400 }
        );
      }
    } else {
      // Admin guard against reactivating a cancelled booking without re-validating stock
      if (
        existing.status === BookingStatus.CANCELLED &&
        targetStatus !== BookingStatus.CANCELLED
      ) {
        return NextResponse.json(
          {
            error:
              "Pesanan yang sudah dibatalkan tidak dapat diubah kembali karena kuota stok telah dilepas.",
          },
          { status: 400 }
        );
      }
    }

    const updated = await prisma.booking.update({
      where: { id: existing.id },
      data: { status: targetStatus },
      include: {
        user: {
          select: { id: true, name: true, email: true, phone: true },
        },
        items: {
          include: {
            gear: {
              select: {
                id: true,
                name: true,
                slug: true,
                brand: true,
                category: true,
                imageUrl: true,
              },
            },
          },
        },
        reviews: true,
      },
    });

    return NextResponse.json({ booking: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    console.error("PATCH /api/bookings/[id] error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui status pesanan" },
      { status: 500 }
    );
  }
}
