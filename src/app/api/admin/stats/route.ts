import { NextResponse } from "next/server";
import { BookingStatus } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const MONTH_NAMES_ID = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

export async function GET() {
  try {
    await requireAdmin();

    const [gears, bookings] = await Promise.all([
      prisma.gear.findMany({
        select: { id: true, stock: true },
      }),
      prisma.booking.findMany({
        include: {
          items: {
            select: { quantity: true },
          },
        },
      }),
    ]);

    const totalGearCount = gears.length;
    const totalGearStock = gears.reduce((sum, g) => sum + g.stock, 0);

    const revenueStatuses = new Set<BookingStatus>([
      BookingStatus.CONFIRMED,
      BookingStatus.RENTED,
      BookingStatus.COMPLETED,
    ]);

    let totalRevenue = 0;
    let pendingBookings = 0;
    let activeRentedBookings = 0;
    let activeRentedUnits = 0;

    for (const b of bookings) {
      if (revenueStatuses.has(b.status)) {
        totalRevenue += b.totalPrice;
      }
      if (b.status === BookingStatus.PENDING) {
        pendingBookings++;
      }
      if (b.status === BookingStatus.RENTED) {
        activeRentedBookings++;
        activeRentedUnits += b.items.reduce((s, i) => s + i.quantity, 0);
      }
    }

    // Build last 6 months chart dynamically based on current date
    const now = new Date();
    const monthlyTrend: Array<{
      key: string;
      label: string;
      revenue: number;
      bookingsCount: number;
    }> = [];

    const bucketMap = new Map<
      string,
      { key: string; label: string; revenue: number; bookingsCount: number }
    >();

    for (let offset = 5; offset >= 0; offset--) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1));
      const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
      const label = `${MONTH_NAMES_ID[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(-2)}`;
      const entry = { key, label, revenue: 0, bookingsCount: 0 };
      monthlyTrend.push(entry);
      bucketMap.set(key, entry);
    }

    for (const b of bookings) {
      if (b.status === BookingStatus.CANCELLED) continue;
      // Group by booking startDate (or createdAt) so seeded historical/active rentals populate months cleanly
      const refDate = b.startDate;
      const key = `${refDate.getUTCFullYear()}-${String(refDate.getUTCMonth() + 1).padStart(2, "0")}`;
      const bucket = bucketMap.get(key);
      if (bucket) {
        bucket.bookingsCount += 1;
        if (revenueStatuses.has(b.status)) {
          bucket.revenue += b.totalPrice;
        }
      }
    }

    return NextResponse.json({
      kpis: {
        totalRevenue,
        pendingBookings,
        activeRentedBookings,
        activeRentedUnits,
        totalGearCount,
        totalGearStock,
        totalBookingsCount: bookings.length,
      },
      monthlyTrend,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Autentikasi diperlukan" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json(
        { error: "Hanya Admin yang dapat mengakses statistik" },
        { status: 403 }
      );
    }
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json(
      { error: "Gagal mengambil statistik dashboard" },
      { status: 500 }
    );
  }
}
