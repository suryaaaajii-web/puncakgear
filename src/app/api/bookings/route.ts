import { NextResponse } from "next/server";
import { BookingStatus, type Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { getGearAvailabilityMap } from "@/lib/availability";
import {
  calculateRentalDays,
  calculateRentalPricing,
  normalizeUtcDate,
} from "@/lib/pricing";

const VALID_GUARANTEE = new Set(["KTP", "KTM", "SIM"]);
const VALID_PICKUP = new Set(["Ambil di Basecamp", "Antar Kurir"]);

export async function GET(request: Request) {
  try {
    const user = await requireAuth();
    const { searchParams } = new URL(request.url);
    const all = searchParams.get("all") === "true";
    const statusFilter = searchParams.get("status");
    const q = searchParams.get("q")?.trim();

    if (all && user.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Akses ditolak" },
        { status: 403 }
      );
    }

    const where: Prisma.BookingWhereInput = {};
    if (!all) {
      where.userId = user.id;
    }

    if (
      statusFilter &&
      statusFilter !== "ALL" &&
      Object.values(BookingStatus).includes(statusFilter as BookingStatus)
    ) {
      where.status = statusFilter as BookingStatus;
    }

    if (q) {
      where.OR = [
        { bookingCode: { contains: q, mode: "insensitive" } },
        { user: { name: { contains: q, mode: "insensitive" } } },
        { user: { email: { contains: q, mode: "insensitive" } } },
      ];
    }

    const bookings = await prisma.booking.findMany({
      where,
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
        reviews: {
          select: {
            id: true,
            gearId: true,
            rating: true,
            comment: true,
            createdAt: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ bookings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Silakan masuk terlebih dahulu" }, { status: 401 });
    }
    console.error("GET /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil data pesanan" },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();

    const startDateInput = String(body.startDate ?? "");
    const endDateInput = String(body.endDate ?? "");
    const guaranteeType = String(body.guaranteeType ?? "").trim();
    const pickupMethod = String(body.pickupMethod ?? "").trim();
    const notes = body.notes ? String(body.notes).trim() : null;
    const paymentProofUrl = body.paymentProofUrl
      ? String(body.paymentProofUrl).trim()
      : null;

    const rawItems = Array.isArray(body.items) ? body.items : [];
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Keranjang sewa kosong. Pilih minimal satu alat." },
        { status: 400 }
      );
    }

    if (!VALID_GUARANTEE.has(guaranteeType)) {
      return NextResponse.json(
        { error: "Jenis jaminan harus KTP, KTM, atau SIM" },
        { status: 400 }
      );
    }

    if (!VALID_PICKUP.has(pickupMethod)) {
      return NextResponse.json(
        { error: "Metode pengambilan tidak valid" },
        { status: 400 }
      );
    }

    let startDate: Date;
    let endDate: Date;
    let totalDays: number;
    try {
      startDate = normalizeUtcDate(startDateInput);
      endDate = normalizeUtcDate(endDateInput);
      totalDays = calculateRentalDays(startDate, endDate);
    } catch (err) {
      return NextResponse.json(
        { error: err instanceof Error ? err.message : "Tanggal sewa tidak valid" },
        { status: 400 }
      );
    }

    // Deduplicate quantities per gearId
    const qtyByGear = new Map<string, number>();
    for (const entry of rawItems) {
      const gearId = String(entry?.gearId ?? "").trim();
      const qty = Number(entry?.quantity);
      if (!gearId || !Number.isInteger(qty) || qty < 1) {
        return NextResponse.json(
          { error: "Jumlah unit alat harus minimal 1" },
          { status: 400 }
        );
      }
      qtyByGear.set(gearId, (qtyByGear.get(gearId) ?? 0) + qty);
    }

    const gearIds = Array.from(qtyByGear.keys());

    const createdBooking = await prisma.$transaction(async (tx) => {
      const gears = await tx.gear.findMany({
        where: { id: { in: gearIds } },
      });

      if (gears.length !== gearIds.length) {
        throw new Error("NOT_FOUND:Sebagian alat tidak ditemukan di katalog");
      }

      const gearMap = new Map(gears.map((g) => [g.id, g]));
      const availabilityMap = await getGearAvailabilityMap(
        gearIds,
        startDate,
        endDate,
        tx
      );

      for (const [gearId, requestedQty] of qtyByGear.entries()) {
        const gear = gearMap.get(gearId)!;
        const avail = availabilityMap.get(gearId);
        const availableStock = avail?.availableStock ?? 0;

        if (requestedQty > availableStock) {
          throw new Error(
            `STOCK_CONFLICT:Stok "${gear.name}" pada tanggal tersebut tersisa ${availableStock} unit (Anda meminta ${requestedQty} unit).`
          );
        }
      }

      const priceInputs = gearIds.map((id) => ({
        pricePerDay: gearMap.get(id)!.pricePerDay,
        quantity: qtyByGear.get(id)!,
      }));

      const pricing = calculateRentalPricing(priceInputs, totalDays);

      // Generate sequential booking code e.g., PG-2026-005
      const year = new Date().getFullYear();
      const prefix = `PG-${year}-`;
      const lastBooking = await tx.booking.findFirst({
        where: { bookingCode: { startsWith: prefix } },
        orderBy: { bookingCode: "desc" },
        select: { bookingCode: true },
      });

      let nextNum = 1;
      if (lastBooking?.bookingCode) {
        const parts = lastBooking.bookingCode.split("-");
        const parsed = Number(parts[2]);
        if (!Number.isNaN(parsed)) {
          nextNum = parsed + 1;
        }
      }
      const bookingCode = `${prefix}${String(nextNum).padStart(3, "0")}`;

      return tx.booking.create({
        data: {
          bookingCode,
          userId: user.id,
          startDate,
          endDate,
          totalDays: pricing.totalDays,
          discountAmount: pricing.discountAmount,
          totalPrice: pricing.totalPrice,
          guaranteeType,
          pickupMethod,
          notes,
          paymentProofUrl,
          status: BookingStatus.PENDING,
          items: {
            create: gearIds.map((gearId) => {
              const gear = gearMap.get(gearId)!;
              const quantity = qtyByGear.get(gearId)!;
              return {
                gearId,
                quantity,
                pricePerDay: gear.pricePerDay,
                subtotal: gear.pricePerDay * quantity * pricing.totalDays,
              };
            }),
          },
        },
        include: {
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
        },
      });
    });

    return NextResponse.json({ booking: createdBooking }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json(
        { error: "Silakan masuk terlebih dahulu untuk melakukan booking" },
        { status: 401 }
      );
    }
    if (error instanceof Error && error.message.startsWith("STOCK_CONFLICT:")) {
      return NextResponse.json(
        { error: error.message.replace("STOCK_CONFLICT:", "") },
        { status: 409 }
      );
    }
    if (error instanceof Error && error.message.startsWith("NOT_FOUND:")) {
      return NextResponse.json(
        { error: error.message.replace("NOT_FOUND:", "") },
        { status: 404 }
      );
    }
    console.error("POST /api/bookings error:", error);
    return NextResponse.json(
      { error: "Gagal membuat pesanan booking" },
      { status: 500 }
    );
  }
}
