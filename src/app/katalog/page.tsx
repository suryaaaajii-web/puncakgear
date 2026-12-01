import { queryGearCatalog } from "@/lib/gear-queries";
import { KatalogClient } from "@/components/KatalogClient";

export const dynamic = "force-dynamic";

type SearchParams = Promise<{
  q?: string;
  category?: string;
  minPrice?: string;
  maxPrice?: string;
  startDate?: string;
  endDate?: string;
  sort?: string;
  onlyAvailable?: string;
  page?: string;
}>;

export default async function KatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;

  const q = sp.q ?? "";
  const category = sp.category ?? "Semua";
  const minPrice = sp.minPrice ?? "";
  const maxPrice = sp.maxPrice ?? "";
  const startDate = sp.startDate ?? "";
  const endDate = sp.endDate ?? "";
  const onlyAvailable = sp.onlyAvailable === "true";

  const validSorts = ["newest", "cheapest", "expensive", "rating"] as const;
  const sort = validSorts.includes(sp.sort as (typeof validSorts)[number])
    ? (sp.sort as (typeof validSorts)[number])
    : "newest";

  const data = await queryGearCatalog({
    q: q || undefined,
    category: category !== "Semua" ? category : undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    sort,
    onlyAvailable,
    page: 1,
    limit: 9,
  });

  return (
    <KatalogClient
      initialItems={data.items}
      initialPagination={data.pagination}
      initialFilters={{
        q,
        category,
        minPrice,
        maxPrice,
        startDate,
        endDate,
        sort,
        onlyAvailable,
      }}
    />
  );
}
