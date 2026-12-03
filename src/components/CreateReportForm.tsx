"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Category, Urgency } from "@prisma/client";
import {
  AlertTriangle,
  ArrowRight,
  Camera,
  CheckCircle2,
  Copy,
  EyeOff,
  FilePlus2,
  Loader2,
  MapPin,
  Search,
  Trash2,
} from "lucide-react";
import { CATEGORY_OPTIONS } from "@/lib/constants";
import { compressImageToBase64 } from "@/lib/image-compress";
import { useToast } from "./ToastProvider";

interface CreatedReportResult {
  id: string;
  ticketCode: string;
  title: string;
}

export function CreateReportForm() {
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<Category>("JALAN_TROTOAR");
  const [location, setLocation] = useState("");
  const [urgency, setUrgency] = useState<Urgency>("SEDANG");
  const [description, setDescription] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(false);

  const [photoUrl, setPhotoUrl] = useState("");
  const [photoInfo, setPhotoInfo] = useState<{ name: string; sizeKb: number } | null>(
    null
  );
  const [compressing, setCompressing] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [createdReport, setCreatedReport] = useState<CreatedReportResult | null>(
    null
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCompressing(true);
    try {
      const { dataUrl, sizeKb } = await compressImageToBase64(file, 800, 0.7);
      setPhotoUrl(dataUrl);
      setPhotoInfo({ name: file.name, sizeKb });
      showToast(`Foto berhasil dikompresi (${sizeKb} KB).`, "success");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses foto",
        "error"
      );
    } finally {
      setCompressing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!photoUrl) {
      showToast("Mohon unggah foto bukti kerusakan fasilitas terlebih dahulu.", "warning");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          location,
          urgency,
          description,
          isAnonymous,
          photoUrl,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Gagal mengirim laporan", "error");
        return;
      }

      setCreatedReport(data.report);
      showToast(
        `Laporan terkirim! Kode Tiket: ${data.report.ticketCode}`,
        "success"
      );
    } catch {
      showToast("Terjadi kesalahan jaringan saat mengirim laporan.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const copyTicket = async () => {
    if (!createdReport) return;
    try {
      await navigator.clipboard.writeText(createdReport.ticketCode);
      showToast("Kode tiket disalin ke clipboard.", "success");
    } catch {
      showToast("Salin manual kode tiket Anda.", "info");
    }
  };

  if (createdReport) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-10 shadow-sm text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900">
          Laporan Berhasil Dikirim!
        </h2>
        <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
          Pengaduan Anda untuk <span className="font-semibold text-slate-800">{createdReport.title}</span> telah masuk ke sistem dan menunggu verifikasi petugas.
        </p>

        <div className="mt-6 mx-auto max-w-sm rounded-2xl border-2 border-dashed border-[#0F4C5C]/30 bg-[#F8FAFC] p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Kode Tiket Pelacakan Anda
          </p>
          <div className="mt-2 flex items-center justify-center gap-2">
            <span className="font-mono text-2xl sm:text-3xl font-extrabold text-[#0F4C5C] tracking-wider">
              {createdReport.ticketCode}
            </span>
            <button
              type="button"
              onClick={copyTicket}
              title="Salin kode tiket"
              className="rounded-lg border border-slate-200 bg-white p-2 text-slate-600 hover:bg-slate-100 cursor-pointer"
            >
              <Copy className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-500">
            Simpan kode ini untuk memantau perkembangan perbaikan kapan saja.
          </p>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href={`/laporan/${createdReport.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-[#0F4C5C] px-5 py-3 text-sm font-bold text-white hover:bg-[#0A3642] transition-colors"
          >
            Lihat Detail Laporan
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href={`/lacak?kode=${createdReport.ticketCode}`}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Search className="h-4 w-4" />
            Lacak Tiket
          </Link>
          <button
            type="button"
            onClick={() => {
              setCreatedReport(null);
              setTitle("");
              setLocation("");
              setDescription("");
              setPhotoUrl("");
              setPhotoInfo(null);
              setIsAnonymous(false);
            }}
            className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-[#EA580C] hover:bg-orange-50 transition-colors cursor-pointer"
          >
            Buat Laporan Lain
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm space-y-6"
    >
      {/* Judul */}
      <div>
        <label
          htmlFor="report-title"
          className="block text-sm font-bold text-slate-800 mb-1.5"
        >
          Judul Pengaduan <span className="text-rose-600">*</span>
        </label>
        <input
          id="report-title"
          type="text"
          required
          minLength={5}
          maxLength={150}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Contoh: Lampu PJU Mati di Perempatan Jl. Sudirman"
          className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
        />
      </div>

      {/* Kategori & Urgensi */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="report-category"
            className="block text-sm font-bold text-slate-800 mb-1.5"
          >
            Kategori Fasilitas <span className="text-rose-600">*</span>
          </label>
          <select
            id="report-category"
            value={category}
            onChange={(e) => setCategory(e.target.value as Category)}
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 text-sm font-medium text-slate-900 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
          >
            {CATEGORY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-slate-500">
            {CATEGORY_OPTIONS.find((c) => c.value === category)?.description}
          </p>
        </div>

        <div>
          <span className="block text-sm font-bold text-slate-800 mb-1.5">
            Tingkat Urgensi <span className="text-rose-600">*</span>
          </span>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  val: "RENDAH",
                  label: "Rendah",
                  desc: "Tidak mendesak",
                  activeCls: "border-slate-700 bg-slate-800 text-white",
                },
                {
                  val: "SEDANG",
                  label: "Sedang",
                  desc: "Mengganggu",
                  activeCls: "border-amber-600 bg-amber-500 text-white",
                },
                {
                  val: "TINGGI",
                  label: "Tinggi",
                  desc: "Bahaya/Darurat",
                  activeCls: "border-rose-600 bg-rose-600 text-white",
                },
              ] as const
            ).map((opt) => {
              const active = urgency === opt.val;
              return (
                <button
                  key={opt.val}
                  type="button"
                  onClick={() => setUrgency(opt.val)}
                  className={`rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
                    active
                      ? opt.activeCls
                      : "border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-1 text-xs font-bold">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {opt.label}
                  </div>
                  <p
                    className={`mt-0.5 text-[11px] ${
                      active ? "text-white/90" : "text-slate-500"
                    }`}
                  >
                    {opt.desc}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Lokasi Spesifik */}
      <div>
        <label
          htmlFor="report-location"
          className="block text-sm font-bold text-slate-800 mb-1.5"
        >
          Lokasi Spesifik <span className="text-rose-600">*</span>
        </label>
        <div className="relative">
          <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#EA580C]" />
          <input
            id="report-location"
            type="text"
            required
            minLength={4}
            maxLength={200}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Contoh: Depan SDN 01 Sukamaju, Jl. Melati No. 12, Kec. Coblong"
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-3 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
          />
        </div>
      </div>

      {/* Deskripsi */}
      <div>
        <label
          htmlFor="report-description"
          className="block text-sm font-bold text-slate-800 mb-1.5"
        >
          Deskripsi & Kronologi Kejadian <span className="text-rose-600">*</span>
        </label>
        <textarea
          id="report-description"
          required
          minLength={15}
          maxLength={3000}
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Jelaskan kondisi kerusakan secara rinci, perkiraan sejak kapan terjadi, dan dampaknya terhadap keselamatan atau kenyamanan warga..."
          className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
        />
      </div>

      {/* Upload Foto Bukti (Kompresi Canvas Client-Side) */}
      <div>
        <label className="block text-sm font-bold text-slate-800 mb-1.5">
          Foto Bukti Lapangan <span className="text-rose-600">*</span>
        </label>
        <p className="text-xs text-slate-500 mb-2.5">
          Foto otomatis dikompresi di perangkat Anda (maks. lebar 800px, JPEG kualitas 0.7) agar cepat diunggah dan hemat kuota.
        </p>

        {photoUrl ? (
          <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-slate-50">
            <img
              src={photoUrl}
              alt="Preview bukti laporan"
              className="max-h-80 w-full object-cover"
            />
            <div className="flex items-center justify-between bg-white px-4 py-2.5 border-t border-slate-200">
              <span className="text-xs font-medium text-slate-600">
                {photoInfo?.name} ·{" "}
                <span className="font-bold text-emerald-700">
                  Terkompresi {photoInfo?.sizeKb} KB
                </span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setPhotoUrl("");
                  setPhotoInfo(null);
                }}
                className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Ganti Foto
              </button>
            </div>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-[#F8FAFC] px-6 py-10 text-center hover:border-[#0F4C5C] hover:bg-slate-50 transition-colors cursor-pointer">
            {compressing ? (
              <>
                <Loader2 className="h-8 w-8 animate-spin text-[#0F4C5C]" />
                <p className="mt-2 text-sm font-semibold text-[#0F4C5C]">
                  Mengompresi gambar...
                </p>
              </>
            ) : (
              <>
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#0F4C5C]/10 text-[#0F4C5C]">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-3 text-sm font-bold text-slate-800">
                  Klik untuk pilih atau ambil foto bukti
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  Format JPG, PNG, atau WebP
                </p>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>
        )}
      </div>

      {/* Opsi Anonim */}
      <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={isAnonymous}
            onChange={(e) => setIsAnonymous(e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0F4C5C] focus:ring-[#0F4C5C]"
          />
          <div>
            <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <EyeOff className="h-4 w-4 text-[#0F4C5C]" />
              Sembunyikan Nama Saya (Pelapor Anonim)
            </span>
            <p className="mt-0.5 text-xs text-slate-500">
              Identitas Anda akan ditampilkan sebagai &ldquo;Pelapor Anonim&rdquo; pada halaman publik, namun laporan tetap tercatat di halaman Laporan Saya.
            </p>
          </div>
        </label>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3 pt-2">
        <Link
          href="/"
          className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-100"
        >
          Batal
        </Link>
        <button
          type="submit"
          disabled={submitting || compressing}
          className="inline-flex items-center gap-2 rounded-xl bg-[#EA580C] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#C2410C] disabled:opacity-60 transition-colors cursor-pointer"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Mengirim Laporan...
            </>
          ) : (
            <>
              <FilePlus2 className="h-4 w-4" />
              Kirim Pengaduan Sekarang
            </>
          )}
        </button>
      </div>
    </form>
  );
}
