import Link from "next/link";
import { redirect } from "next/navigation";
import { BookingStatus } from "@prisma/client";
import { ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AdminClient } from "@/components/AdminClient";

export const dynamic = "force-dynamic";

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

export default async function AdminPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/admin");
  }

  if (user.role !== "ADMIN") {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-rose-200 bg-white p-8 shadow-md space-y-4">
          <ShieldAlert className="mx-auto h-12 w-12 text-rose-600" />
          <h1 className="text-xl font-extrabold text-slate-900">
            Akses Khusus Admin / Pemilik
          </h1>
          <p className="text-sm text-slate-600">
            Anda saat ini masuk sebagai Penyewa ({user.email}). Halaman ini
            hanya dapat diakses oleh akun dengan peran ADMIN.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <Link
              href="/dashboard"
              className="rounded-xl bg-[#1B4332] px-5 py-2.5 text-sm font-bold text-white"
            >
              Ke Dashboard Saya
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const [gears, bookings] = await Promise.all([
    prisma.gear.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.booking.findMany({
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
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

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
    const d = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - offset, 1)
    );
    const key = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
    const label = `${MONTH_NAMES_ID[d.getUTCMonth()]} ${String(d.getUTCFullYear()).slice(-2)}`;
    const entry = { key, label, revenue: 0, bookingsCount: 0 };
    monthlyTrend.push(entry);
    bucketMap.set(key, entry);
  }

  for (const b of bookings) {
    if (b.status === BookingStatus.CANCELLED) continue;
    const key = `${b.startDate.getUTCFullYear()}-${String(b.startDate.getUTCMonth() + 1).padStart(2, "0")}`;
    const bucket = bucketMap.get(key);
    if (bucket) {
      bucket.bookingsCount += 1;
      if (revenueStatuses.has(b.status)) {
        bucket.revenue += b.totalPrice;
      }
    }
  }

  return (
    <AdminClient
      initialKpis={{
        totalRevenue,
        pendingBookings,
        activeRentedBookings,
        activeRentedUnits,
        totalGearCount: gears.length,
        totalGearStock: gears.reduce((s, g) => s + g.stock, 0),
        totalBookingsCount: bookings.length,
      }}
      initialMonthlyTrend={monthlyTrend}
      initialGears={gears.map((g) => ({
        ...g,
        createdAt: g.createdAt.toISOString(),
      }))}
      initialBookings={bookings.map((b) => ({
        id: b.id,
        bookingCode: b.bookingCode,
        startDate: b.startDate.toISOString(),
        endDate: b.endDate.toISOString(),
        totalDays: b.totalDays,
        discountAmount: b.discountAmount,
        totalPrice: b.totalPrice,
        guaranteeType: b.guaranteeType,
        pickupMethod: b.pickupMethod,
        notes: b.notes,
        paymentProofUrl: b.paymentProofUrl,
        status: b.status,
        createdAt: b.createdAt.toISOString(),
        user: b.user,
        items: b.items,
      }))}
    />
  );
}
