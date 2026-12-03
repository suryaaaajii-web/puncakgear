import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  EyeOff,
  FilePlus2,
  FolderKanban,
  MapPin,
  ThumbsUp,
} from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatDateId } from "@/lib/constants";
import { CategoryBadge, StatusBadge, UrgencyBadge } from "@/components/StatusBadge";

export const dynamic = "force-dynamic";

export default async function LaporanSayaPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/masuk?redirect=/laporan-saya");
  }

  const myReports = await prisma.report.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    include: {
      statusLogs: {
        orderBy: { createdAt: "desc" },
        take: 1,
      },
      _count: {
        select: { comments: true },
      },
    },
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-bold text-[#0F4C5C]">
            <FolderKanban className="h-3.5 w-3.5" />
            RIWAYAT PENGADUAN PRIBADI
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            Laporan Saya
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Daftar pengaduan yang Anda kirimkan sebagai{" "}
            <span className="font-semibold text-slate-800">{user.name}</span>.
          </p>
        </div>

        <Link
          href="/lapor"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#C2410C] transition-colors"
        >
          <FilePlus2 className="h-4 w-4" />
          Buat Laporan Baru
        </Link>
      </div>

      {myReports.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <p className="text-base font-bold text-slate-800">
            Anda belum pernah membuat laporan pengaduan.
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Temukan fasilitas umum yang rusak? Laporkan sekarang agar segera ditangani.
          </p>
          <Link
            href="/lapor"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#C2410C]"
          >
            <FilePlus2 className="h-4 w-4" />
            Buat Laporan Pertama
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {myReports.map((report) => {
            const latestLog = report.statusLogs[0];
            return (
              <div
                key={report.id}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm hover:border-[#0F4C5C]/40 transition-colors"
              >
                <div className="grid grid-cols-1 md:grid-cols-12">
                  <div className="md:col-span-3 bg-slate-100">
                    <img
                      src={report.photoUrl}
                      alt={report.title}
                      className="h-48 md:h-full w-full object-cover"
                    />
                  </div>

                  <div className="md:col-span-9 p-5 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="rounded-md bg-slate-100 border border-slate-200 px-2.5 py-0.5 font-mono text-xs font-bold text-[#0F4C5C]">
                            {report.ticketCode}
                          </span>
                          <StatusBadge status={report.status} />
                          <CategoryBadge category={report.category} />
                          <UrgencyBadge urgency={report.urgency} />
                          {report.isAnonymous && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-white">
                              <EyeOff className="h-3 w-3" />
                              Anonim
                            </span>
                          )}
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                          <Calendar className="h-3.5 w-3.5" />
                          {formatDateId(report.createdAt)}
                        </span>
                      </div>

                      <Link href={`/laporan/${report.id}`}>
                        <h2 className="text-lg font-bold text-slate-900 hover:text-[#0F4C5C]">
                          {report.title}
                        </h2>
                      </Link>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 text-[#EA580C]" />
                        {report.location}
                      </p>

                      {latestLog && (
                        <div className="mt-3 rounded-xl border border-slate-200 bg-[#F8FAFC] p-3">
                          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            Pembaruan Terakhir ({latestLog.updatedBy})
                          </p>
                          <p className="mt-0.5 text-xs sm:text-sm text-slate-700">
                            {latestLog.note}
                          </p>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <ThumbsUp className="h-3.5 w-3.5 text-[#0F4C5C]" />
                          {report.upvoteCount} Dukungan
                        </span>
                        <span>{report._count.comments} Komentar</span>
                      </div>

                      <div className="flex items-center gap-3">
                        <Link
                          href={`/lacak?kode=${report.ticketCode}`}
                          className="text-xs font-semibold text-slate-600 hover:text-[#0F4C5C]"
                        >
                          Lihat Timeline
                        </Link>
                        <Link
                          href={`/laporan/${report.id}`}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#0F4C5C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#0A3642]"
                        >
                          Detail Laporan
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
