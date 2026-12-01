import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { GearDetailClient } from "@/components/GearDetailClient";

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ startDate?: string; endDate?: string }>;
};

export default async function GearDetailPage({
  params,
  searchParams,
}: PageProps) {
  const { slug } = await params;
  const sp = await searchParams;

  const gear = await prisma.gear.findUnique({
    where: { slug },
    include: {
      reviews: {
        include: {
          user: { select: { id: true, name: true } },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!gear) {
    notFound();
  }

  const reviewCount = gear.reviews.length;
  const avgRating =
    reviewCount > 0
      ? Number(
          (
            gear.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
          ).toFixed(1)
        )
      : 0;

  return (
    <GearDetailClient
      gear={{
        id: gear.id,
        name: gear.name,
        slug: gear.slug,
        category: gear.category,
        brand: gear.brand,
        description: gear.description,
        specifications: gear.specifications,
        pricePerDay: gear.pricePerDay,
        stock: gear.stock,
        condition: gear.condition,
        imageUrl: gear.imageUrl,
        isFeatured: gear.isFeatured,
        avgRating,
        reviewCount,
        reviews: gear.reviews.map((r) => ({
          id: r.id,
          rating: r.rating,
          comment: r.comment,
          createdAt: r.createdAt.toISOString(),
          user: r.user,
        })),
      }}
      initialStartDate={sp.startDate}
      initialEndDate={sp.endDate}
    />
  );
}
