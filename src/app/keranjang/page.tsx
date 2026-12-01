"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  Loader2,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
} from "lucide-react";
import { formatRupiah } from "@/lib/constants";
import { getTodayUtcString } from "@/lib/pricing";
import { useCart } from "@/components/CartProvider";
import { useToast } from "@/components/ToastProvider";

export default function KeranjangPage() {
  const router = useRouter();
  const {
    items,
    startDate,
    endDate,
    pricing,
    hydrated,
    setDates,
    updateQuantity,
    removeItem,
  } = useCart();
  const { showToast } = useToast();
  const today = getTodayUtcString();

  const [availMap, setAvailMap] = useState<Record<string, number>>({});
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    let active = true;
    async function verifyAllAvailability() {
      if (!hydrated || items.length === 0 || !startDate || !endDate) return;
      setChecking(true);
      try {
        const entries = await Promise.all(
          items.map(async (item) => {
            const res = await fetch(
              `/api/gear/${item.slug}/availability?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}`,
              { cache: "no-store" }
            );
            if (!res.ok) return [item.gearId, item.stock] as const;
            const data = await res.json();
            return [item.gearId, Number(data.availableStock)] as const;
          })
        );
        if (active) {
          setAvailMap(Object.fromEntries(entries));
        }
      } finally {
        if (active) setChecking(false);
      }
    }
    verifyAllAvailability();
    return () => {
      active = false;
    };
  }, [hydrated, items, startDate, endDate]);

  if (!hydrated) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#1B4332]" />
      </div>
    );
  }

  const hasConflict = items.some((item) => {
    const avail = availMap[item.gearId];
    return avail !== undefined && item.quantity > avail;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
        Keranjang Sewa Alat
      </h1>
      <p className="mt-1 text-sm text-slate-600">
        Atur tanggal sewa dan jumlah unit sebelum melanjutkan ke konfirmasi
        booking.
      </p>

      {items.length === 0 ? (
        <div className="mt-8 rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <ShoppingBag className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-bold text-slate-800">
            Keranjang sewa Anda masih kosong
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Pilih tenda, carrier, atau paket bundling di katalog kami.
          </p>
          <Link
            href="/katalog"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#B45309] transition-colors"
          >
            Jelajahi Katalog Alat
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Column: Items & Date Picker */}
          <div className="lg:col-span-8 space-y-5">
            {/* Rental Date Range Box */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 text-sm font-bold text-[#1B4332]">
                    <Calendar className="h-4 w-4 text-[#D97706]" />
                    Rentang Tanggal Sewa ({pricing.totalDays} hari)
                  </p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Mengubah tanggal otomatis mengecek sisa stok tiap alat.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={(e) => setDates(e.target.value, endDate)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#1B4332] focus:outline-none"
                  />
                  <span className="text-xs font-semibold text-slate-400">
                    s/d
                  </span>
                  <input
                    type="date"
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => setDates(startDate, e.target.value)}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-800 focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {hasConflict && (
              <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">
                    Sebagian alat melebihi stok tersedia pada tanggal pilihan
                  </p>
                  <p className="text-xs mt-0.5">
                    Sesuaikan jumlah unit atau hapus item yang stoknya penuh
                    sebelum checkout.
                  </p>
                </div>
              </div>
            )}

            {/* Cart Items List */}
            <div className="space-y-4">
              {items.map((item) => {
                const realAvail = availMap[item.gearId] ?? item.stock;
                const exceeds =
                  availMap[item.gearId] !== undefined &&
                  item.quantity > realAvail;
                const itemSubtotal =
                  item.pricePerDay * item.quantity * pricing.totalDays;

                return (
                  <div
                    key={item.gearId}
                    className={`flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm ${
                      exceeds ? "border-rose-300" : "border-slate-200/80"
                    }`}
                  >
                    <Link
                      href={`/alat/${item.slug}`}
                      className="h-24 w-28 shrink-0 overflow-hidden rounded-xl bg-[#F1F5F2]"
                    >
                      <img
                        src={item.imageUrl || "/images/gear-placeholder.svg"}
                        alt={item.name}
                        className="h-full w-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#D97706]">
                        {item.category} · {item.brand}
                      </span>
                      <Link
                        href={`/alat/${item.slug}`}
                        className="block truncate text-base font-bold text-[#1E293B] hover:text-[#1B4332]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">
                        {formatRupiah(item.pricePerDay)} / hari ·{" "}
                        {checking ? (
                          "mengecek stok..."
                        ) : (
                          <span
                            className={
                              exceeds
                                ? "font-bold text-rose-600"
                                : "font-semibold text-emerald-700"
                            }
                          >
                            Tersedia {realAvail} unit
                          </span>
                        )}
                      </p>

                      {exceeds && (
                        <button
                          type="button"
                          onClick={() => {
                            if (realAvail <= 0) {
                              removeItem(item.gearId);
                            } else {
                              updateQuantity(item.gearId, realAvail);
                            }
                            showToast("Jumlah disesuaikan dengan sisa stok.", "info");
                          }}
                          className="mt-1.5 text-xs font-bold text-rose-600 underline"
                        >
                          {realAvail <= 0
                            ? "Hapus (stok habis)"
                            : `Sesuaikan ke ${realAvail} unit`}
                        </button>
                      )}
                    </div>

                    <div className="flex w-full sm:w-auto items-center justify-between sm:flex-col sm:items-end gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.gearId, item.quantity - 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-7 text-center text-sm font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={item.quantity >= realAvail}
                          onClick={() =>
                            updateQuantity(item.gearId, item.quantity + 1)
                          }
                          className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            removeItem(item.gearId);
                            showToast(
                              `${item.name} dihapus dari keranjang.`,
                              "info"
                            );
                          }}
                          aria-label="Hapus item"
                          className="ml-1 rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="text-sm font-extrabold text-[#1B4332]">
                        {formatRupiah(itemSubtotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Column: Summary */}
          <div className="lg:col-span-4">
            <div className="sticky top-22 rounded-3xl border border-slate-200/90 bg-white p-6 shadow-md space-y-4">
              <h2 className="text-lg font-extrabold text-[#1E293B]">
                Ringkasan Sewa
              </h2>

              <div className="space-y-2.5 text-sm border-t border-slate-100 pt-4">
                <div className="flex justify-between text-slate-600">
                  <span>Durasi Sewa</span>
                  <span className="font-bold text-slate-900">
                    {pricing.totalDays} hari
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal Alat</span>
                  <span className="font-semibold text-slate-800">
                    {formatRupiah(pricing.grossTotal)}
                  </span>
                </div>

                {pricing.discountEligible ? (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span className="inline-flex items-center gap-1">
                      <Sparkles className="h-4 w-4" />
                      Diskon &gt; 3 Hari (10%)
                    </span>
                    <span>- {formatRupiah(pricing.discountAmount)}</span>
                  </div>
                ) : (
                  <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-800">
                    Tambah durasi menjadi minimal <strong>4 hari</strong> untuk
                    mendapatkan <strong>diskon otomatis 10%</strong>!
                  </div>
                )}

                <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-[#1B4332]">
                  <span>Total Estimasi</span>
                  <span>{formatRupiah(pricing.totalPrice)}</span>
                </div>
              </div>

              <button
                type="button"
                disabled={checking || hasConflict}
                onClick={() => router.push("/checkout")}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#B45309] disabled:opacity-50 transition-colors cursor-pointer"
              >
                Lanjut ke Checkout
                <ArrowRight className="h-4 w-4" />
              </button>

              <Link
                href="/katalog"
                className="block text-center text-xs font-bold text-[#1B4332] hover:underline"
              >
                + Tambah Alat Lainnya
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
