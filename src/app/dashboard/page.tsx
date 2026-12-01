import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { DashboardClient } from "@/components/DashboardClient";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  booking?: string;
}>;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const user = await getSessionUser();
  if (!user) {
    redirect("/login?redirect=/dashboard");
  }

  const sp = await searchParams;

  const bookings = await prisma.booking.findMany({
    where: { userId: user.id },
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

  const serialized = bookings.map((b) => ({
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
    status: b.status,
    createdAt: b.createdAt.toISOString(),
    user: b.user,
    items: b.items.map((item) => ({
      id: item.id,
      gearId: item.gearId,
      quantity: item.quantity,
      pricePerDay: item.pricePerDay,
      subtotal: item.subtotal,
      gear: item.gear,
    })),
    reviews: b.reviews.map((r) => ({
      id: r.id,
      gearId: r.gearId,
      rating: r.rating,
      comment: r.comment,
      createdAt: r.createdAt.toISOString(),
    })),
  }));

  return (
    <DashboardClient
      userName={user.name}
      userRole={user.role}
      initialBookings={serialized}
      highlightedCode={sp.booking}
    />
  );
}
