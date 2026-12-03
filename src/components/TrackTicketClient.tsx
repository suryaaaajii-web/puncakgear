"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  Ticket,
} from "lucide-react";
import type { ReportDetailDTO } from "@/lib/report-queries";
import { formatDateTimeId } from "@/lib/constants";
import { CategoryBadge, StatusBadge, UrgencyBadge } from "./StatusBadge";

export function TrackTicketClient({
  initialCode,
  initialReport,
}: {
  initialCode: string;
  initialReport: ReportDetailDTO | null;
}) {
  const router = useRouter();
  const [codeInput, setCodeInput] = useState(initialCode);
  const [report, setReport] = useState<ReportDetailDTO | null>(initialReport);
  const [searchedCode, setSearchedCode] = useState(initialCode);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(
    initialCode && !initialReport
      ? `Kode tiket "${initialCode}" tidak ditemukan dalam sistem.`
      : null
  );

  const handleTrack = async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;

    setLoading(true);
    setErrorMsg(null);
    setSearchedCode(clean);
    router.replace(`/lacak?kode=${encodeURIComponent(clean)}`, { scroll: false });

    try {
      const res = await fetch(`/api/reports/${encodeURIComponent(clean)}`, {
        cache: "no-store",
      });
      const data = await res.json();
      if (!res.ok || !data.report) {
        setReport(null);
        setErrorMsg(`Kode tiket "${clean}" tidak ditemukan dalam sistem.`);
      } else {
        setReport(data.report);
      }
    } catch {
      setErrorMsg("Gagal memeriksa kode tiket. Periksa koneksi Anda.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleTrack(codeInput);
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center mb-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-3.5 py-1 text-xs font-bold text-[#0F4C5C]">
          <Ticket className="h-3.5 w-3.5" />
          PELACAKAN TIKET PUBLIK
        </span>
        <h1 className="mt-3 text-2xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
          Lacak Progres Pengaduan Anda
        </h1>
        <p className="mt-2 text-sm sm:text-base text-slate-600 max-w-xl mx-auto">
          Masukkan kode tiket unik Anda untuk memantau status terkini dan riwayat tanggapan resmi petugas tanpa perlu login.
        </p>
      </div>

      {/* Search Card */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-sm">
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              required
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              placeholder="Contoh: RT-2026-001"
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-3.5 pl-12 pr-4 font-mono text-sm sm:text-base font-bold uppercase text-slate-900 placeholder:normal-case placeholder:font-sans placeholder:font-normal placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-[#C2410C] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Search className="h-4 w-4" />
            )}
            Lacak Tiket
          </button>
        </form>

        <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-slate-500">
          <span>Coba tiket contoh:</span>
          {["RT-2026-001", "RT-2026-002", "RT-2026-003", "RT-2026-004"].map(
            (sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setCodeInput(sample);
                  handleTrack(sample);
                }}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-semibold text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white transition-colors cursor-pointer"
              >
                {sample}
              </button>
            )
          )}
        </div>
      </div>

      {/* Error State */}
      {errorMsg && (
        <div className="mt-6 rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-base font-bold text-rose-800">{errorMsg}</p>
          <p className="mt-1 text-xs sm:text-sm text-rose-700">
            Pastikan format kode tiket benar (misalnya <span className="font-mono font-bold">RT-2026-001</span>).
          </p>
        </div>
      )}

      {/* Result */}
      {report && (
        <div className="mt-8 space-y-6">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-[#F8FAFC] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-base font-extrabold text-[#0F4C5C]">
                  {report.ticketCode}
                </span>
                <StatusBadge status={report.status} size="md" />
              </div>
              <Link
                href={`/laporan/${report.id}`}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#EA580C] hover:underline"
              >
                Buka Halaman Detail & Diskusi
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 p-6 md:grid-cols-12">
              <div className="md:col-span-5">
                <img
                  src={report.photoUrl}
                  alt={report.title}
                  className="aspect-[4/3] w-full rounded-xl object-cover border border-slate-200"
                />
              </div>

              <div className="md:col-span-7 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-2">
                    <CategoryBadge category={report.category} />
                    <UrgencyBadge urgency={report.urgency} />
                  </div>
                  <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                    {report.title}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                    {report.description}
                  </p>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 pt-2 border-t border-slate-100">
                  <p className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                    <span className="font-medium text-slate-700">
                      {report.location}
                    </span>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Dilaporkan pada {formatDateTimeId(report.createdAt)} oleh{" "}
                    <span className="font-semibold text-slate-700">
                      {report.reporterName}
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Tracking Timeline */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="flex items-center gap-2 text-base font-extrabold text-slate-900 mb-5">
              <Clock className="h-5 w-5 text-[#0F4C5C]" />
              Timeline Progres Penanganan ({report.statusLogs.length} Tahap)
            </h3>

            <div className="relative pl-6 space-y-5 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {report.statusLogs.map((log, idx) => {
                const isLatest = idx === report.statusLogs.length - 1;
                return (
                  <div key={log.id} className="relative">
                    <span
                      className={`absolute -left-6 top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white ${
                        isLatest
                          ? "border-[#EA580C] ring-4 ring-orange-100"
                          : "border-[#0F4C5C]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isLatest ? "bg-[#EA580C]" : "bg-[#0F4C5C]"
                        }`}
                      />
                    </span>

                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={log.status} />
                        <span className="text-xs text-slate-500">
                          {formatDateTimeId(log.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                        {log.note}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-slate-500">
                        Petugas: {log.updatedBy}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {report.resolvedPhotoUrl && (
              <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/50 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Foto Bukti Penyelesaian Lapangan
                </p>
                <img
                  src={report.resolvedPhotoUrl}
                  alt="Hasil perbaikan fasilitas"
                  className="max-h-72 w-full rounded-xl object-cover border border-emerald-200"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {!searchedCode && !report && !errorMsg && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-sm text-slate-500">
          Masukkan kode tiket pada kolom di atas atau pilih salah satu tiket contoh untuk melihat timeline penanganan.
        </div>
      )}
    </div>
  );
}
