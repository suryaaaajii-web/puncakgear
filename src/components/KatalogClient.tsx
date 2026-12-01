"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Filter,
  Loader2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { GEAR_CATEGORIES } from "@/lib/constants";
import type { GearListItem } from "@/lib/gear-queries";
import { getTodayUtcString } from "@/lib/pricing";
import { GearCard } from "./GearCard";

interface FilterState {
  q: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  startDate: string;
  endDate: string;
  sort: "newest" | "cheapest" | "expensive" | "rating";
  onlyAvailable: boolean;
}

interface KatalogClientProps {
  initialItems: GearListItem[];
  initialPagination: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
  initialFilters: FilterState;
}

export function KatalogClient({
  initialItems,
  initialPagination,
  initialFilters,
}: KatalogClientProps) {
  const router = useRouter();
  const today = getTodayUtcString();

  const [items, setItems] = useState<GearListItem[]>(initialItems);
  const [pagination, setPagination] = useState(initialPagination);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const buildQueryString = (f: FilterState, pageNum: number) => {
    const params = new URLSearchParams();
    if (f.q.trim()) params.set("q", f.q.trim());
    if (f.category && f.category !== "Semua") params.set("category", f.category);
    if (f.minPrice) params.set("minPrice", f.minPrice);
    if (f.maxPrice) params.set("maxPrice", f.maxPrice);
    if (f.startDate && f.endDate) {
      params.set("startDate", f.startDate);
      params.set("endDate", f.endDate);
    }
    if (f.sort !== "newest") params.set("sort", f.sort);
    if (f.onlyAvailable) params.set("onlyAvailable", "true");
    params.set("page", String(pageNum));
    params.set("limit", "9");
    return params;
  };

  const fetchCatalog = async (
    nextFilters: FilterState,
    pageNum: number,
    append: boolean
  ) => {
    if (append) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    try {
      const params = buildQueryString(nextFilters, pageNum);
      const urlParams = new URLSearchParams(params);
      urlParams.delete("limit");
      if (pageNum === 1) urlParams.delete("page");
      const nextUrl = urlParams.toString()
        ? `/katalog?${urlParams.toString()}`
        : "/katalog";
      router.replace(nextUrl, { scroll: false });

      const res = await fetch(`/api/gear?${params.toString()}`, {
        cache: "no-store",
      });
      if (!res.ok) return;
      const data = await res.json();
      setItems((prev) => (append ? [...prev, ...data.items] : data.items));
      setPagination(data.pagination);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const applyFilterUpdate = (patch: Partial<FilterState>) => {
    const nextFilters = { ...filters, ...patch };
    setFilters(nextFilters);
    void fetchCatalog(nextFilters, 1, false);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void fetchCatalog(filters, 1, false);
  };

  const handleReset = () => {
    const resetFilters: FilterState = {
      q: "",
      category: "Semua",
      minPrice: "",
      maxPrice: "",
      startDate: "",
      endDate: "",
      sort: "newest",
      onlyAvailable: false,
    };
    setFilters(resetFilters);
    void fetchCatalog(resetFilters, 1, false);
  };

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-bold uppercase tracking-wider text-[#1B4332]">
          <SlidersHorizontal className="h-4 w-4" />
          Filter Katalog
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-[#D97706] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      {/* Date Range Availability Check */}
      <div className="space-y-2.5 rounded-xl bg-emerald-50/70 p-3.5 border border-emerald-100">
        <p className="flex items-center gap-1.5 text-xs font-bold text-[#1B4332]">
          <Calendar className="h-3.5 w-3.5" />
          Cek Stok Berdasarkan Tanggal
        </p>
        <div className="space-y-2">
          <div>
            <label className="text-[11px] font-semibold text-slate-600">
              Tanggal Mulai
            </label>
            <input
              type="date"
              min={today}
              value={filters.startDate}
              onChange={(e) => {
                const val = e.target.value;
                const nextEnd =
                  !filters.endDate || filters.endDate < val
                    ? val
                    : filters.endDate;
                applyFilterUpdate({ startDate: val, endDate: nextEnd });
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1B4332] focus:outline-none"
            />
          </div>
          <div>
            <label className="text-[11px] font-semibold text-slate-600">
              Tanggal Selesai
            </label>
            <input
              type="date"
              min={filters.startDate || today}
              value={filters.endDate}
              onChange={(e) => {
                const val = e.target.value;
                const nextStart = filters.startDate || val;
                applyFilterUpdate({ startDate: nextStart, endDate: val });
              }}
              className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-[#1B4332] focus:outline-none"
            />
          </div>
          {(filters.startDate || filters.endDate) && (
            <button
              type="button"
              onClick={() =>
                applyFilterUpdate({ startDate: "", endDate: "" })
              }
              className="text-[11px] font-semibold text-rose-600 hover:underline cursor-pointer"
            >
              Hapus filter tanggal
            </button>
          )}
        </div>
      </div>

      {/* Available Only Toggle */}
      <label className="flex items-center gap-2.5 cursor-pointer select-none">
        <input
          type="checkbox"
          checked={filters.onlyAvailable}
          onChange={(e) =>
            applyFilterUpdate({ onlyAvailable: e.target.checked })
          }
          className="h-4 w-4 rounded border-slate-300 text-[#1B4332] focus:ring-[#1B4332]"
        />
        <span className="text-sm font-medium text-slate-700">
          Hanya tampilkan stok tersedia
        </span>
      </label>

      {/* Categories */}
      <div className="space-y-2">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Kategori Alat
        </p>
        <div className="space-y-1">
          {["Semua", ...GEAR_CATEGORIES].map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => applyFilterUpdate({ category: cat })}
              className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition-colors cursor-pointer ${
                filters.category === cat
                  ? "bg-[#1B4332] text-white font-semibold"
                  : "text-slate-700 hover:bg-slate-100"
              }`}
            >
              <span>{cat}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="space-y-2.5">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
          Harga Per Hari (Rp)
        </p>
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min={0}
            step={5000}
            placeholder="Min"
            value={filters.minPrice}
            onChange={(e) => applyFilterUpdate({ minPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B4332] focus:outline-none"
          />
          <input
            type="number"
            min={0}
            step={5000}
            placeholder="Maks"
            value={filters.maxPrice}
            onChange={(e) => applyFilterUpdate({ maxPrice: e.target.value })}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B4332] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[
            { label: "< 25rb", min: "", max: "25000" },
            { label: "25rb–50rb", min: "25000", max: "50000" },
            { label: "> 50rb", min: "50000", max: "" },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() =>
                applyFilterUpdate({ minPrice: preset.min, maxPrice: preset.max })
              }
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-[#1B4332] hover:text-[#1B4332] cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Search */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            Katalog Alat Gunung &amp; Camping
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Menampilkan {items.length} dari {pagination.total} perlengkapan siap
            sewa
          </p>
        </div>

        <form
          onSubmit={handleSearchSubmit}
          className="flex w-full md:w-auto items-center gap-2"
        >
          <div className="relative flex-1 md:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={filters.q}
              onChange={(e) =>
                setFilters((prev) => ({ ...prev, q: e.target.value }))
              }
              placeholder="Cari tenda, Naturehike, carrier..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-10 pr-3 text-sm text-slate-800 focus:border-[#1B4332] focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-[#1B4332] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F] transition-colors cursor-pointer"
          >
            Cari
          </button>
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="lg:hidden rounded-xl border border-slate-200 bg-white p-2.5 text-slate-700 hover:bg-slate-100"
            aria-label="Buka Filter"
          >
            <Filter className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Main Grid */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">
          <div className="sticky top-22 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
            {filterSidebarContent}
          </div>
        </aside>

        {/* Mobile Filter Modal */}
        {mobileFilterOpen && (
          <div className="fixed inset-0 z-50 flex lg:hidden">
            <div
              className="fixed inset-0 bg-slate-900/50"
              onClick={() => setMobileFilterOpen(false)}
            />
            <div className="relative ml-auto h-full w-80 max-w-full overflow-y-auto bg-white p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <span className="font-bold text-slate-900">Filter</span>
                <button
                  type="button"
                  onClick={() => setMobileFilterOpen(false)}
                  className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              {filterSidebarContent}
            </div>
          </div>
        )}

        {/* Results Column */}
        <div className="lg:col-span-9 space-y-5">
          {/* Active Bar & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-sm">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {filters.startDate && filters.endDate ? (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-semibold text-[#1B4332]">
                  <Calendar className="h-3.5 w-3.5" />
                  Ketersediaan: {filters.startDate} s/d {filters.endDate}
                </span>
              ) : (
                <span className="text-slate-500">
                  Pilih tanggal di filter untuk cek sisa unit secara real-time
                </span>
              )}
              {filters.category !== "Semua" && (
                <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 font-semibold text-amber-800">
                  {filters.category}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <label
                htmlFor="catalog-sort"
                className="text-xs font-semibold text-slate-500"
              >
                Urutkan:
              </label>
              <select
                id="catalog-sort"
                value={filters.sort}
                onChange={(e) =>
                  applyFilterUpdate({
                    sort: e.target.value as FilterState["sort"],
                  })
                }
                className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800 focus:border-[#1B4332] focus:outline-none"
              >
                <option value="newest">Terbaru</option>
                <option value="cheapest">Harga Termurah</option>
                <option value="expensive">Harga Termahal</option>
                <option value="rating">Rating Tertinggi</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white py-20 text-slate-500">
              <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
              <p className="mt-3 text-sm font-medium">
                Memuat katalog &amp; mengecek stok...
              </p>
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
              <p className="text-lg font-bold text-slate-800">
                Tidak ada alat yang cocok dengan filter Anda
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Coba ubah kata kunci, rentang harga, atau tanggal sewa Anda.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2D6A4F] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Reset Semua Filter
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {items.map((gear) => (
                  <GearCard
                    key={gear.id}
                    gear={gear}
                    startDate={filters.startDate || undefined}
                    endDate={filters.endDate || undefined}
                  />
                ))}
              </div>

              {pagination.page < pagination.totalPages && (
                <div className="pt-4 text-center">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() =>
                      fetchCatalog(filters, pagination.page + 1, true)
                    }
                    className="inline-flex items-center gap-2 rounded-xl border border-[#1B4332] bg-white px-6 py-3 text-sm font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors disabled:opacity-60 cursor-pointer"
                  >
                    {loadingMore && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    Muat Lebih Banyak ({pagination.total - items.length} lagi)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
