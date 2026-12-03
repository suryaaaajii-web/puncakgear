import React from "react";
import { redirect } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import { CreateReportForm } from "@/components/CreateReportForm";

export const dynamic = "force-dynamic";

export default async function CreateReportPage() {
  const user = await getSessionUser();
  if (!user) {
    redirect("/masuk?redirect=/lapor");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F4C5C]/10 px-3 py-1 text-xs font-bold text-[#0F4C5C]">
          <ShieldAlert className="h-3.5 w-3.5" />
          FORMULIR PENGADUAN WARGA
        </span>
        <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
          Buat Laporan Fasilitas Publik
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Laporkan kerusakan infrastruktur atau layanan publik dengan informasi lokasi dan foto bukti yang jelas agar segera ditindaklanjuti.
        </p>
      </div>

      <CreateReportForm />
    </div>
  );
}
