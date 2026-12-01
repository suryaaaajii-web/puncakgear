"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Compass, Search } from "lucide-react";
import { GEAR_CATEGORIES } from "@/lib/constants";
import { addDaysUtcString, getTodayUtcString } from "@/lib/pricing";

export function HeroSearchForm() {
  const router = useRouter();
  const today = getTodayUtcString();
  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(addDaysUtcString(today, 2));
  const [category, setCategory] = useState("Semua");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (startDate) params.set("startDate", startDate);
    if (endDate) params.set("endDate", endDate < startDate ? startDate : endDate);
    if (category && category !== "Semua") params.set("category", category);
    router.push(`/katalog?${params.toString()}`);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-8 rounded-2xl bg-white p-3 sm:p-4 shadow-2xl border border-white/20"
    >
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#1B4332] focus-within:bg-white transition-colors">
          <label
            htmlFor="hero-start"
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500"
          >
            <Calendar className="h-3.5 w-3.5 text-[#1B4332]" />
            Tanggal Mulai
          </label>
          <input
            id="hero-start"
            type="date"
            min={today}
            value={startDate}
            onChange={(e) => {
              const val = e.target.value;
              setStartDate(val);
              if (endDate < val) setEndDate(val);
            }}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#1B4332] focus-within:bg-white transition-colors">
          <label
            htmlFor="hero-end"
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500"
          >
            <Calendar className="h-3.5 w-3.5 text-[#1B4332]" />
            Tanggal Selesai
          </label>
          <input
            id="hero-end"
            type="date"
            min={startDate || today}
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
          />
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 focus-within:border-[#1B4332] focus-within:bg-white transition-colors">
          <label
            htmlFor="hero-category"
            className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500"
          >
            <Compass className="h-3.5 w-3.5 text-[#1B4332]" />
            Kategori Alat
          </label>
          <select
            id="hero-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="mt-1 w-full bg-transparent text-sm font-semibold text-slate-900 focus:outline-none"
          >
            <option value="Semua">Semua Kategori</option>
            {GEAR_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          type="submit"
          className="flex items-center justify-center gap-2 rounded-xl bg-[#D97706] px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#B45309] active:scale-[0.99] transition-all cursor-pointer"
        >
          <Search className="h-4 w-4" />
          Cek Ketersediaan
        </button>
      </div>
    </form>
  );
}
