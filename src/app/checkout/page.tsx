"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import {
  formatDateID,
  formatRupiah,
  GUARANTEE_TYPES,
  PICKUP_METHODS,
} from "@/lib/constants";
import { useAuth } from "@/components/AuthProvider";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";

export default function CheckoutPage() {
  const router = useRouter();
  const { user } = useAuth();
  const { items, startDate, endDate, pricing, hydrated, clearCart } = useCart();
  const { showToast } = useToast();

  const [guaranteeType, setGuaranteeType] = useState<string>("KTP");
  const [pickupMethod, setPickupMethod] = useState<string>("Ambil di Basecamp");
  const [notes, setNotes] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [uploadingProof, setUploadingProof] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-md space-y-4">
          <ShieldCheck className="mx-auto h-12 w-12 text-[#1B4332]" />
          <h1 className="text-xl font-extrabold text-slate-900">
            Masuk Terlebih Dahulu untuk Checkout
          </h1>
          <p className="text-sm text-slate-600">
            Keranjang sewa Anda tetap tersimpan aman. Silakan masuk atau daftar
            akun untuk melanjutkan konfirmasi booking.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 pt-2 justify-center">
            <Link
              href="/login?redirect=/checkout"
              className="rounded-xl bg-[#D97706] px-6 py-3 text-sm font-bold text-white hover:bg-[#B45309]"
            >
              Masuk Akun
            </Link>
            <Link
              href="/register?redirect=/checkout"
              className="rounded-xl border border-[#1B4332] px-6 py-3 text-sm font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white"
            >
              Daftar Baru
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
          <h1 className="text-xl font-extrabold text-slate-900">
            Tidak Ada Alat di Keranjang
          </h1>
          <p className="text-sm text-slate-600">
            Silakan pilih alat yang ingin disewa terlebih dahulu.
          </p>
          <Link
            href="/katalog"
            className="inline-block rounded-xl bg-[#1B4332] px-6 py-3 text-sm font-bold text-white"
          >
            Lihat Katalog
          </Link>
        </div>
      </div>
    );
  }

  const handleUploadProof = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProof(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(
          res.status === 413
            ? "Ukuran file terlalu besar (maksimal 3 MB). Perkecil gambar atau tempel URL gambar."
            : data.error || "Gagal mengunggah bukti transfer",
          "error"
        );
        return;
      }
      setPaymentProofUrl(data.url);
      showToast(
        data.storage === "base64"
          ? "Bukti transfer berhasil dilampirkan (Base64)!"
          : "Bukti transfer berhasil diunggah!",
        "success"
      );
    } catch {
      showToast("Terjadi kesalahan saat mengunggah file.", "error");
    } finally {
      setUploadingProof(false);
    }
  };

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          startDate,
          endDate,
          guaranteeType,
          pickupMethod,
          notes,
          paymentProofUrl: paymentProofUrl || null,
          items: items.map((i) => ({
            gearId: i.gearId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal membuat pesanan", "error");
        return;
      }

      clearCart();
      showToast(
        `Booking ${data.booking.bookingCode} berhasil dibuat!`,
        "success"
      );
      router.push(
        `/dashboard?booking=${encodeURIComponent(data.booking.bookingCode)}`
      );
    } catch {
      showToast("Terjadi kesalahan jaringan saat konfirmasi booking.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/keranjang"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#1B4332]"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Keranjang
      </Link>

      <h1 className="mt-4 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
        Konfirmasi &amp; Checkout Sewa
      </h1>

      <form
        onSubmit={handleConfirmBooking}
        className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
      >
        {/* Left Form */}
        <div className="lg:col-span-7 space-y-6">
          {/* Renter Info */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold text-[#1E293B]">
              1. Identitas Penyewa
            </h2>
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Nama</p>
                <p className="font-bold text-slate-800">{user.name}</p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">Email</p>
                <p className="truncate font-semibold text-slate-800">
                  {user.email}
                </p>
              </div>
              <div className="rounded-xl bg-slate-50 p-3">
                <p className="text-xs text-slate-400">WhatsApp</p>
                <p className="font-semibold text-slate-800">{user.phone}</p>
              </div>
            </div>
          </div>

          {/* Pickup Method */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1E293B]">
              <MapPin className="h-4 w-4 text-[#D97706]" />
              2. Metode Pengambilan Alat
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PICKUP_METHODS.map((method) => (
                <label
                  key={method.value}
                  className={`cursor-pointer rounded-2xl border p-4 transition-all ${
                    pickupMethod === method.value
                      ? "border-[#1B4332] bg-emerald-50/60 ring-1 ring-[#1B4332]"
                      : "border-slate-200 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="pickupMethod"
                    value={method.value}
                    checked={pickupMethod === method.value}
                    onChange={(e) => setPickupMethod(e.target.value)}
                    className="sr-only"
                  />
                  <p className="text-sm font-bold text-slate-900">
                    {method.label}
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    {method.description}
                  </p>
                </label>
              ))}
            </div>
          </div>

          {/* Guarantee Type */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-3">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1E293B]">
              <ShieldCheck className="h-4 w-4 text-[#D97706]" />
              3. Jenis Jaminan Identitas (Dititipkan Saat Ambil)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {GUARANTEE_TYPES.map((g) => (
                <label
                  key={g.value}
                  className={`cursor-pointer rounded-xl border px-4 py-3 text-center transition-all ${
                    guaranteeType === g.value
                      ? "border-[#1B4332] bg-[#1B4332] text-white font-bold"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <input
                    type="radio"
                    name="guaranteeType"
                    value={g.value}
                    checked={guaranteeType === g.value}
                    onChange={(e) => setGuaranteeType(e.target.value)}
                    className="sr-only"
                  />
                  <span className="text-sm font-bold">{g.value}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Payment Simulation & Proof Upload */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm space-y-4">
            <h2 className="flex items-center gap-2 text-base font-bold text-[#1E293B]">
              <CreditCard className="h-4 w-4 text-[#D97706]" />
              4. Pembayaran &amp; Bukti Transfer (Opsional / Simulasi)
            </h2>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-slate-900">
                Rekening Basecamp PuncakGear:
              </p>
              <p>Bank BCA: 8610-4455-90 a.n. PuncakGear Indonesia</p>
              <p>Bank Mandiri: 1370-0088-2211 a.n. PuncakGear Indonesia</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#1B4332] bg-white px-4 py-2.5 text-xs font-bold text-[#1B4332] hover:bg-emerald-50 transition-colors">
                {uploadingProof ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Upload className="h-4 w-4" />
                )}
                Unggah Bukti Transfer
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadProof}
                  className="hidden"
                />
              </label>

              <button
                type="button"
                onClick={() => {
                  setPaymentProofUrl("/images/gear-placeholder.svg");
                  showToast("Simulasi bukti transfer terpasang.", "info");
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Simulasi Bukti Transfer
              </button>
            </div>

            <input
              type="text"
              value={paymentProofUrl}
              onChange={(e) => setPaymentProofUrl(e.target.value)}
              placeholder="Atau tempel URL gambar bukti transfer (https://...)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-800 focus:border-[#1B4332] focus:outline-none"
            />

            {paymentProofUrl && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                <img
                  src={paymentProofUrl}
                  alt="Bukti Transfer"
                  className="h-12 w-12 rounded-lg object-cover border border-emerald-200"
                />
                <div className="text-xs">
                  <p className="font-bold text-[#1B4332]">
                    Bukti transfer terlampir
                  </p>
                  <p className="text-slate-600 truncate max-w-[220px]">
                    {paymentProofUrl.startsWith("data:")
                      ? "Gambar disematkan (Data URL / Base64)"
                      : paymentProofUrl}
                  </p>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500">
                Catatan untuk Admin (Opsional)
              </label>
              <textarea
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Contoh: Ambil alat hari Jumat jam 16.00 WIB, tujuan Gunung Merbabu..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-800 focus:border-[#1B4332] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-22 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-lg space-y-5">
            <h2 className="text-lg font-extrabold text-[#1E293B]">
              Detail Booking Anda
            </h2>

            <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 px-4 py-3 text-xs">
              <p className="font-bold text-[#1B4332]">Periode Sewa</p>
              <p className="mt-0.5 text-sm font-extrabold text-slate-900">
                {formatDateID(startDate)} – {formatDateID(endDate)} (
                {pricing.totalDays} hari)
              </p>
            </div>

            <div className="divide-y divide-slate-100 max-h-72 overflow-y-auto pr-1">
              {items.map((item) => (
                <div
                  key={item.gearId}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.quantity} unit × {formatRupiah(item.pricePerDay)} ×{" "}
                      {pricing.totalDays} hari
                    </p>
                  </div>
                  <p className="shrink-0 font-bold text-slate-900">
                    {formatRupiah(
                      item.pricePerDay * item.quantity * pricing.totalDays
                    )}
                  </p>
                </div>
              ))}
            </div>

            <div className="space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span>{formatRupiah(pricing.grossTotal)}</span>
              </div>
              {pricing.discountEligible && (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-4 w-4" />
                    Diskon &gt; 3 Hari (10%)
                  </span>
                  <span>- {formatRupiah(pricing.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-lg font-extrabold text-[#1B4332]">
                <span>Total Bayar</span>
                <span>{formatRupiah(pricing.totalPrice)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#B45309] disabled:opacity-60 transition-colors cursor-pointer"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              Konfirmasi &amp; Buat Booking
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
