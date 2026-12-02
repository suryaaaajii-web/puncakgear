import type { Prisma } from "@prisma/client";
import { prisma } from "./prisma";
import { getGearAvailabilityMap } from "./availability";
import { normalizeUtcDate } from "./pricing";

export interface GearListItem {
  id: string;
  name: string;
  slug: string;
  category: string;
  brand: string;
  description: string;
  specifications: string;
  pricePerDay: number;
  stock: number;
  availableStock: number;
  condition: string;
  imageUrl: string;
  isFeatured: boolean;
  avgRating: number;
  reviewCount: number;
  createdAt: string;
}

export interface GearQueryParams {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  startDate?: string;
  endDate?: string;
  sort?: "newest" | "cheapest" | "expensive" | "rating";
  featured?: boolean;
  onlyAvailable?: boolean;
  page?: number;
  limit?: number;
}

export async function queryGearCatalog(params: GearQueryParams) {
  const page = Math.max(1, params.page ?? 1);
  const limit = Math.min(50, Math.max(1, params.limit ?? 12));

  const where: Prisma.GearWhereInput = {};

  if (params.category && params.category !== "Semua") {
    where.category = params.category;
  }

  if (params.featured) {
    where.isFeatured = true;
  }

  const priceFilter: Prisma.IntFilter = {};
  if (
    typeof params.minPrice === "number" &&
    !Number.isNaN(params.minPrice) &&
    params.minPrice >= 0
  ) {
    priceFilter.gte = params.minPrice;
  }

  if (
    typeof params.maxPrice === "number" &&
    !Number.isNaN(params.maxPrice) &&
    params.maxPrice > 0
  ) {
    priceFilter.lte = params.maxPrice;
  }

  if (Object.keys(priceFilter).length > 0) {
    where.pricePerDay = priceFilter;
  }

  if (params.q && params.q.trim().length > 0) {
    const keyword = params.q.trim();
    where.OR = [
      { name: { contains: keyword, mode: "insensitive" } },
      { brand: { contains: keyword, mode: "insensitive" } },
      { description: { contains: keyword, mode: "insensitive" } },
      { category: { contains: keyword, mode: "insensitive" } },
    ];
  }

  const gears = await prisma.gear.findMany({
    where,
    include: {
      reviews: {
        select: { rating: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // Compute availability dynamically if date range is provided
  let availabilityMap: Map<string, { availableStock: number }> | null = null;
  if (params.startDate && params.endDate) {
    try {
      const start = normalizeUtcDate(params.startDate);
      const end = normalizeUtcDate(params.endDate);
      if (end.getTime() >= start.getTime()) {
        availabilityMap = await getGearAvailabilityMap(
          gears.map((g) => g.id),
          start,
          end,
          prisma
        );
      }
    } catch {
      availabilityMap = null;
    }
  }

  let items: GearListItem[] = gears.map((g) => {
    const reviewCount = g.reviews.length;
    const avgRating =
      reviewCount > 0
        ? Number(
            (
              g.reviews.reduce((sum, r) => sum + r.rating, 0) / reviewCount
            ).toFixed(1)
          )
        : 0;
    const availableStock = availabilityMap
      ? (availabilityMap.get(g.id)?.availableStock ?? g.stock)
      : g.stock;

    return {
      id: g.id,
      name: g.name,
      slug: g.slug,
      category: g.category,
      brand: g.brand,
      description: g.description,
      specifications: g.specifications,
      pricePerDay: g.pricePerDay,
      stock: g.stock,
      availableStock,
      condition: g.condition,
      imageUrl: g.imageUrl,
      isFeatured: g.isFeatured,
      avgRating,
      reviewCount,
      createdAt: g.createdAt.toISOString(),
    };
  });

  if (params.onlyAvailable) {
    items = items.filter((item) => item.availableStock > 0);
  }

  // Sort dynamically
  const sort = params.sort ?? "newest";
  if (sort === "cheapest") {
    items.sort((a, b) => a.pricePerDay - b.pricePerDay);
  } else if (sort === "expensive") {
    items.sort((a, b) => b.pricePerDay - a.pricePerDay);
  } else if (sort === "rating") {
    items.sort((a, b) => {
      if (b.avgRating !== a.avgRating) return b.avgRating - a.avgRating;
      return b.reviewCount - a.reviewCount;
    });
  } else {
    items.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * limit;
  const paginated = items.slice(startIdx, startIdx + limit);

  return {
    items: paginated,
    pagination: {
      total,
      page: safePage,
      limit,
      totalPages,
    },
  };
}

export async function getCategoryCounts() {
  const rows = await prisma.gear.groupBy({
    by: ["category"],
    _count: { id: true },
  });
  const map: Record<string, number> = {};
  for (const r of rows) {
    map[r.category] = r._count.id;
  }
  return map;
}
