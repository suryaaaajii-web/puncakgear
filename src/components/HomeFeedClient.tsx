"use client";

import React, { useEffect, useState } from "react";
import { Category, ReportStatus } from "@prisma/client";
import {
  ArrowUpDown,
  Filter,
  Loader2,
  RotateCcw,
  Search,
} from "lucide-react";
import type { ReportSummaryDTO } from "@/lib/report-queries";
import { CATEGORY_OPTIONS, STATUS_LABELS } from "@/lib/constants";
import { ReportCard } from "./ReportCard";

export function HomeFeedClient({
  initialReports,
}: {
  initialReports: ReportSummaryDTO[];
}) {
  const [reports, setReports] = useState<ReportSummaryDTO[]>(initialReports);
  const [category, setCategory] = useState<Category | "ALL">("ALL");
  const [status, setStatus] = useState<ReportStatus | "ALL">("ALL");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"latest" | "most_upvoted">("latest");
  const [loading, setLoading] = useState(false);

  const fetchFiltered = async (params: {
    category: Category | "ALL";
    status: ReportStatus | "ALL";
    search: string;
    sort: "latest" | "most_upvoted";
  }) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (params.category !== "ALL") qs.set("category", params.category);
      if (params.status !== "ALL") qs.set("status", params.status);
      if (params.search.trim()) qs.set("search", params.search.trim());
      qs.set("sort", params.sort);

      const res = await fetch(`/api/reports?${qs.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        setReports(data.reports ?? []);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFiltered({ category, status, search, sort });
    }, 220);
    return () => clearTimeout(timer);
  }, [category, status, search, sort]);

  const handleReset = () => {
    setCategory("ALL");
    setStatus("ALL");
    setSearch("");
    setSort("latest");
  };

  const handleUpvoteChange = (
    reportId: string,
    upvoted: boolean,
    count: number
  ) => {
    setReports((prev) =>
      prev.map((r) =>
        r.id === reportId
          ? { ...r, hasUpvoted: upvoted, upvoteCount: count }
          : r
      )
    );
  };

  const statusTabs: Array<{ value: ReportStatus | "ALL"; label: string }> = [
    { value: "ALL", label: "Semua Status" },
    { value: "MENUNGGU", label: STATUS_LABELS.MENUNGGU },
    { value: "DIPROSES", label: STATUS_LABELS.DIPROSES },
    { value: "SELESAI", label: STATUS_LABELS.SELESAI },
    { value: "DITOLAK", label: STATUS_LABELS.DITOLAK },
  ];

  const hasActiveFilter =
    category !== "ALL" ||
    status !== "ALL" ||
    search.trim() !== "" ||
    sort !== "latest";

  return (
    <section id="feed-laporan" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Controls */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between mb-6">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-bold text-[#0F4C5C]">
            <Filter className="h-3.5 w-3.5" />
            FEED LAPORAN PUBLIK
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Pantau Pengaduan & Progres Perbaikan
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Dukung laporan prioritas di lingkungan Anda agar segera ditindaklanjuti petugas.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500">
          {loading && (
            <span className="inline-flex items-center gap-1.5 text-[#0F4C5C] font-semibold">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Memperbarui...
            </span>
          )}
          <span className="rounded-lg bg-white border border-slate-200 px-3 py-1.5 font-semibold text-slate-700">
            Menampilkan {reports.length} laporan
          </span>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm mb-8 space-y-4">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          {/* Search */}
          <div className="relative md:col-span-5">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul, lokasi, atau kode tiket (RT-2026-001)..."
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
            />
          </div>

          {/* Category */}
          <div className="md:col-span-4">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category | "ALL")}
              aria-label="Filter kategori"
              className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] px-3.5 py-2.5 text-sm font-medium text-slate-800 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
            >
              <option value="ALL">Semua Kategori Fasilitas</option>
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort */}
          <div className="md:col-span-3">
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <select
                value={sort}
                onChange={(e) =>
                  setSort(e.target.value as "latest" | "most_upvoted")
                }
                aria-label="Urutkan laporan"
                className="w-full rounded-xl border border-slate-200 bg-[#F8FAFC] py-2.5 pl-10 pr-3.5 text-sm font-medium text-slate-800 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
              >
                <option value="latest">Urutkan: Terbaru</option>
                <option value="most_upvoted">Urutkan: Paling Banyak Didukung</option>
              </select>
            </div>
          </div>
        </div>

        {/* Status pills + Reset */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {statusTabs.map((tab) => {
              const active = status === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setStatus(tab.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#0F4C5C] text-white shadow-sm"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#EA580C] hover:bg-orange-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Report Grid */}
      {reports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-slate-800">
            Tidak ada laporan yang cocok dengan filter saat ini.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Coba ubah kata kunci pencarian atau reset filter status/kategori.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={handleReset}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-sm font-semibold text-white hover:bg-[#0A3642]"
            >
              <RotateCcw className="h-4 w-4" />
              Tampilkan Semua Laporan
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {reports.map((report) => (
            <ReportCard
              key={report.id}
              report={report}
              onUpvoteChange={handleUpvoteChange}
            />
          ))}
        </div>
      )}
    </section>
  );
}
