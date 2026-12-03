"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  MapPin,
  MessageSquare,
  ThumbsUp,
  UserCheck,
} from "lucide-react";
import type { ReportSummaryDTO } from "@/lib/report-queries";
import { formatDateId } from "@/lib/constants";
import { CategoryBadge, StatusBadge, UrgencyBadge } from "./StatusBadge";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

export function ReportCard({
  report,
  onUpvoteChange,
}: {
  report: ReportSummaryDTO;
  onUpvoteChange?: (reportId: string, upvoted: boolean, count: number) => void;
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [upvoted, setUpvoted] = useState(report.hasUpvoted);
  const [upvoteCount, setUpvoteCount] = useState(report.upvoteCount);
  const [loadingUpvote, setLoadingUpvote] = useState(false);

  const handleUpvote = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast(
        "Silakan masuk terlebih dahulu untuk mendukung laporan ini.",
        "info"
      );
      router.push("/masuk");
      return;
    }

    if (loadingUpvote) return;
    setLoadingUpvote(true);

    try {
      const res = await fetch(`/api/reports/${report.id}/upvote`, {
        method: "POST",
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Gagal memperbarui dukungan", "error");
        return;
      }

      setUpvoted(data.upvoted);
      setUpvoteCount(data.upvoteCount);
      onUpvoteChange?.(report.id, data.upvoted, data.upvoteCount);
      showToast(
        data.upvoted
          ? "Dukungan Anda tercatat untuk laporan ini."
          : "Dukungan dibatalkan.",
        "success"
      );
    } catch {
      showToast("Terjadi gangguan jaringan saat mengirim dukungan.", "error");
    } finally {
      setLoadingUpvote(false);
    }
  };

  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-[#0F4C5C]/40 hover:shadow-md">
      {/* Photo header */}
      <Link
        href={`/laporan/${report.id}`}
        className="relative block aspect-[16/10] w-full overflow-hidden bg-slate-100"
      >
        <img
          src={report.photoUrl}
          alt={report.title}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
        <div className="absolute top-3 left-3">
          <StatusBadge status={report.status} />
        </div>
        <div className="absolute top-3 right-3 rounded-md bg-slate-900/80 px-2.5 py-1 font-mono text-[11px] font-semibold text-white backdrop-blur-sm">
          {report.ticketCode}
        </div>
        {report.resolvedPhotoUrl && report.status === "SELESAI" && (
          <div className="absolute bottom-2.5 left-3 rounded-md bg-emerald-600/95 px-2 py-0.5 text-[11px] font-semibold text-white shadow">
            Foto Perbaikan Tersedia
          </div>
        )}
      </Link>

      {/* Body */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
          <CategoryBadge category={report.category} />
          <UrgencyBadge urgency={report.urgency} />
        </div>

        <Link href={`/laporan/${report.id}`} className="block">
          <h3 className="text-base font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#0F4C5C] transition-colors">
            {report.title}
          </h3>
        </Link>

        <p className="mt-2 text-sm text-slate-600 line-clamp-2 leading-relaxed">
          {report.description}
        </p>

        <div className="mt-3 space-y-1.5 text-xs text-slate-500">
          <div className="flex items-start gap-1.5">
            <MapPin className="h-3.5 w-3.5 mt-0.5 shrink-0 text-[#EA580C]" />
            <span className="line-clamp-1">{report.location}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1">
              <UserCheck className="h-3.5 w-3.5 text-slate-400" />
              {report.reporterName}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {formatDateId(report.createdAt)}
            </span>
          </div>
        </div>

        {/* Footer action bar */}
        <div className="mt-4 pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleUpvote}
              disabled={loadingUpvote}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer disabled:opacity-60 ${
                upvoted
                  ? "border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-sm"
                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-[#0F4C5C]/50 hover:bg-[#0F4C5C]/5 hover:text-[#0F4C5C]"
              }`}
            >
              <ThumbsUp className="h-3.5 w-3.5" />
              <span>Dukung</span>
              <span className="rounded-full bg-black/10 px-1.5 py-0.5 text-[11px] font-bold">
                {upvoteCount}
              </span>
            </button>

            <Link
              href={`/laporan/${report.id}#komentar`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>{report.commentCount}</span>
            </Link>
          </div>

          <Link
            href={`/laporan/${report.id}`}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#0F4C5C] hover:text-[#EA580C] transition-colors"
          >
            Detail
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}
