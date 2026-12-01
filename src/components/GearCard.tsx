"use client";

import Link from "next/link";
import { PackageCheck, Star } from "lucide-react";
import { formatRupiah } from "@/lib/constants";
import type { GearListItem } from "@/lib/gear-queries";

interface GearCardProps {
  gear: GearListItem;
  startDate?: string;
  endDate?: string;
}

export function GearCard({ gear, startDate, endDate }: GearCardProps) {
  const query =
    startDate && endDate
      ? `?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`
      : "";
  const href = `/alat/${gear.slug}${query}`;
  const isOutOfStock = gear.availableStock <= 0;

  return (
    <Link
      href={href}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-[#1B4332]/30"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F1F5F2]">
        <img
          src={gear.imageUrl || "/images/gear-placeholder.svg"}
          alt={gear.name}
          onError={(e) => {
            const target = e.currentTarget;
            if (!target.src.endsWith("/images/gear-placeholder.svg")) {
              target.src = "/images/gear-placeholder.svg";
            }
          }}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[#1B4332]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm">
            {gear.category}
          </span>
          {gear.isFeatured && (
            <span className="rounded-full bg-[#D97706] px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              Unggulan
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3">
          {isOutOfStock ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-rose-600/95 px-2.5 py-1 text-[11px] font-semibold text-white shadow-sm">
              Stok Penuh
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-[#1B4332] shadow-sm backdrop-blur-sm">
              <PackageCheck className="h-3.5 w-3.5 text-emerald-600" />
              {startDate && endDate
                ? `Tersedia ${gear.availableStock} unit`
                : `Stok ${gear.availableStock} unit`}
            </span>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span className="font-medium uppercase tracking-wide text-slate-500">
            {gear.brand}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-medium text-slate-600">
            {gear.condition}
          </span>
        </div>

        <h3 className="mt-1.5 line-clamp-2 text-base font-bold text-[#1E293B] group-hover:text-[#1B4332] transition-colors">
          {gear.name}
        </h3>

        <div className="mt-2 flex items-center gap-1.5 text-xs">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          {gear.reviewCount > 0 ? (
            <span className="font-semibold text-slate-800">
              {gear.avgRating.toFixed(1)}
              <span className="font-normal text-slate-500">
                {" "}
                ({gear.reviewCount} ulasan)
              </span>
            </span>
          ) : (
            <span className="text-slate-500">Belum ada ulasan</span>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between border-t border-slate-100">
          <div>
            <span className="text-lg font-extrabold text-[#1B4332]">
              {formatRupiah(gear.pricePerDay)}
            </span>
            <span className="text-xs text-slate-500"> / hari</span>
          </div>
          <span className="text-xs font-semibold text-[#D97706] group-hover:underline">
            Lihat Detail →
          </span>
        </div>
      </div>
    </Link>
  );
}
