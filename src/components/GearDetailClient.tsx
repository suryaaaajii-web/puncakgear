"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Loader2,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  AlertTriangle,
} from "lucide-react";
import {
  formatDateID,
  formatRupiah,
  parseSpecifications,
} from "@/lib/constants";
import {
  addDaysUtcString,
  calculateRentalDays,
  calculateRentalPricing,
  getTodayUtcString,
  normalizeUtcDate,
} from "@/lib/pricing";
import { useCart } from "./CartProvider";
import { useToast } from "./ToastProvider";

interface GearReview {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  user: {
    id: string;
    name: string;
  };
}

interface GearDetailProps {
  gear: {
    id: string;
    name: string;
    slug: string;
    category: string;
    brand: string;
    description: string;
    specifications: string;
    pricePerDay: number;
    stock: number;
    condition: string;
    imageUrl: string;
    isFeatured: boolean;
    avgRating: number;
    reviewCount: number;
    reviews: GearReview[];
  };
  initialStartDate?: string;
  initialEndDate?: string;
}

export function GearDetailClient({
  gear,
  initialStartDate,
  initialEndDate,
}: GearDetailProps) {
  const router = useRouter();
  const { addItem, startDate: cartStart, endDate: cartEnd } = useCart();
  const { showToast } = useToast();

  const today = getTodayUtcString();
  const [startDate, setStartDate] = useState(
    initialStartDate || cartStart || today
  );
  const [endDate, setEndDate] = useState(
    initialEndDate || cartEnd || addDaysUtcString(today, 2)
  );
  const [quantity, setQuantity] = useState(1);

  const [checkingAvail, setCheckingAvail] = useState(true);
  const [availableStock, setAvailableStock] = useState(gear.stock);
  const [reservedQty, setReservedQty] = useState(0);

  const specs = parseSpecifications(gear.specifications);

  useEffect(() => {
    let active = true;
    async function checkAvailability() {
      if (!startDate || !endDate) return;
      setCheckingAvail(true);
      try {
        const res = await fetch(
          `/api/gear/${gear.slug}/availability?startDate=${encodeURIComponent(startDate)}&endDate=${encodeURIComponent(endDate)}&quantity=${quantity}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        setAvailableStock(data.availableStock);
        setReservedQty(data.reservedQty);
        setQuantity((prev) =>
          data.availableStock <= 0
            ? 1
            : Math.min(Math.max(1, prev), data.availableStock)
        );
      } finally {
        if (active) setCheckingAvail(false);
      }
    }
    checkAvailability();
    return () => {
      active = false;
    };
  }, [gear.slug, startDate, endDate, quantity]);

  let totalDays = 1;
  try {
    totalDays = calculateRentalDays(
      normalizeUtcDate(startDate),
      normalizeUtcDate(endDate)
    );
  } catch {
    totalDays = 1;
  }

  const pricing = calculateRentalPricing(
    [{ pricePerDay: gear.pricePerDay, quantity }],
    totalDays
  );

  const handleAddToCart = (goToCheckout: boolean) => {
    if (availableStock <= 0) {
      showToast(
        "Stok alat habis pada tanggal pilihan. Silakan pilih tanggal lain.",
        "error"
      );
      return;
    }

    const { datesChanged } = addItem(
      {
        gearId: gear.id,
        slug: gear.slug,
        name: gear.name,
        brand: gear.brand,
        category: gear.category,
        imageUrl: gear.imageUrl,
        pricePerDay: gear.pricePerDay,
        stock: availableStock,
      },
      quantity,
      { startDate, endDate }
    );

    showToast(
      datesChanged
        ? `${gear.name} (${quantity}x) masuk keranjang. Tanggal sewa diselaraskan.`
        : `${gear.name} (${quantity}x) berhasil ditambahkan ke keranjang sewa.`,
      "success"
    );

    if (goToCheckout) {
      router.push("/keranjang");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/katalog"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#1B4332] transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Kembali ke Katalog
      </Link>

      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* LEFT COLUMN: Image, Details, Specs, Reviews */}
        <div className="lg:col-span-7 space-y-8">
          <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
            <div className="relative aspect-[4/3] w-full bg-[#F1F5F2]">
              <img
                src={gear.imageUrl || "/images/gear-placeholder.svg"}
                alt={gear.name}
                onError={(e) => {
                  const target = e.currentTarget;
                  if (!target.src.endsWith("/images/gear-placeholder.svg")) {
                    target.src = "/images/gear-placeholder.svg";
                  }
                }}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-4 left-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#1B4332] px-3 py-1 text-xs font-bold text-white shadow-sm">
                  {gear.category}
                </span>
                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-slate-800 shadow-sm">
                  Kondisi: {gear.condition}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm space-y-6">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
                  {gear.brand}
                </span>
                <div className="flex items-center gap-1.5 text-sm">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {gear.reviewCount > 0 ? (
                    <span className="font-bold text-slate-900">
                      {gear.avgRating.toFixed(1)}{" "}
                      <span className="font-normal text-slate-500">
                        ({gear.reviewCount} ulasan penyewa)
                      </span>
                    </span>
                  ) : (
                    <span className="text-slate-500">Belum ada ulasan</span>
                  )}
                </div>
              </div>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
                {gear.name}
              </h1>
              <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
                {gear.description}
              </p>
            </div>

            {Object.keys(specs).length > 0 && (
              <div className="border-t border-slate-100 pt-6">
                <h2 className="text-base font-bold text-[#1E293B]">
                  Spesifikasi Teknis
                </h2>
                <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {Object.entries(specs).map(([key, val]) => (
                    <div
                      key={key}
                      className="rounded-xl bg-slate-50 px-4 py-3 border border-slate-100"
                    >
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        {key}
                      </p>
                      <p className="mt-0.5 text-sm font-semibold text-slate-800">
                        {val}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* REVIEWS SECTION */}
          <div className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#1E293B]">
                Ulasan Penyewa ({gear.reviewCount})
              </h2>
              {gear.reviewCount > 0 && (
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800 border border-amber-200">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {gear.avgRating.toFixed(1)} / 5.0
                </div>
              )}
            </div>

            {gear.reviews.length === 0 ? (
              <p className="mt-4 text-sm text-slate-500">
                Belum ada ulasan untuk alat ini. Jadilah penyewa pertama yang
                memberikan ulasan setelah pendakian!
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {gear.reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-2xl border border-slate-100 bg-slate-50/70 p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {review.user.name}
                        </p>
                        <p className="text-xs text-slate-400">
                          {formatDateID(review.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-4 w-4 ${
                              star <= review.rating
                                ? "fill-amber-400 text-amber-400"
                                : "text-slate-300"
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm text-slate-700 leading-relaxed">
                      {review.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Sticky Availability & Booking Widget */}
        <div className="lg:col-span-5">
          <div className="sticky top-22 rounded-3xl border border-slate-200/90 bg-white p-6 sm:p-7 shadow-lg space-y-5">
            <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-2xl sm:text-3xl font-extrabold text-[#1B4332]">
                  {formatRupiah(gear.pricePerDay)}
                </span>
                <span className="text-sm text-slate-500"> / hari</span>
              </div>
              <span className="text-xs font-semibold text-slate-500">
                Total inventaris: {gear.stock} unit
              </span>
            </div>

            {/* Date Pickers */}
            <div className="space-y-3">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                <Calendar className="h-4 w-4 text-[#1B4332]" />
                Pilih Tanggal Sewa
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Mulai
                  </label>
                  <input
                    type="date"
                    min={today}
                    value={startDate}
                    onChange={(e) => {
                      const val = e.target.value;
                      setStartDate(val);
                      if (endDate < val) setEndDate(val);
                    }}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">
                    Selesai
                  </label>
                  <input
                    type="date"
                    min={startDate || today}
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-800 focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Live Stock Availability Status */}
            <div
              className={`rounded-2xl border p-3.5 text-sm ${
                checkingAvail
                  ? "border-slate-200 bg-slate-50 text-slate-600"
                  : availableStock > 0
                  ? "border-emerald-200 bg-emerald-50/70 text-[#1B4332]"
                  : "border-rose-200 bg-rose-50 text-rose-700"
              }`}
            >
              {checkingAvail ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Memeriksa ketersediaan stok pada tanggal pilihan...</span>
                </div>
              ) : availableStock > 0 ? (
                <div className="flex items-start gap-2.5">
                  <PackageCheck className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">
                      Tersedia {availableStock} dari {gear.stock} unit
                    </p>
                    {reservedQty > 0 && (
                      <p className="text-xs text-emerald-800/80">
                        ({reservedQty} unit sedang dipesan pada rentang tanggal ini)
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold">Stok penuh pada tanggal tersebut</p>
                    <p className="text-xs text-rose-600">
                      Seluruh {gear.stock} unit sudah dipesan. Coba geser tanggal
                      sewa Anda.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Quantity Stepper */}
            <div className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3">
              <div>
                <p className="text-sm font-bold text-slate-800">Jumlah Unit</p>
                <p className="text-xs text-slate-500">
                  Maksimal {availableStock} unit
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={quantity <= 1 || availableStock <= 0}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-6 text-center text-sm font-extrabold text-slate-900">
                  {availableStock <= 0 ? 0 : quantity}
                </span>
                <button
                  type="button"
                  disabled={quantity >= availableStock || availableStock <= 0}
                  onClick={() =>
                    setQuantity((q) => Math.min(availableStock, q + 1))
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Transparent Price Breakdown */}
            <div className="rounded-2xl bg-slate-50 p-4 space-y-2 text-sm border border-slate-100">
              <div className="flex justify-between text-slate-600">
                <span>
                  {formatRupiah(gear.pricePerDay)} × {quantity} unit ×{" "}
                  {pricing.totalDays} hari
                </span>
                <span className="font-semibold text-slate-800">
                  {formatRupiah(pricing.grossTotal)}
                </span>
              </div>

              {pricing.discountEligible ? (
                <div className="flex justify-between text-emerald-700 font-semibold">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5" />
                    Diskon Durasi &gt; 3 Hari (10%)
                  </span>
                  <span>- {formatRupiah(pricing.discountAmount)}</span>
                </div>
              ) : (
                <p className="text-xs text-[#D97706] font-medium">
                  Tips: Sewa minimal 4 hari (&gt; 3 hari) otomatis hemat 10%!
                </p>
              )}

              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-[#1B4332]">
                <span>Estimasi Total</span>
                <span>{formatRupiah(pricing.totalPrice)}</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                disabled={checkingAvail || availableStock <= 0}
                onClick={() => handleAddToCart(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3.5 text-sm font-bold text-white shadow-md hover:bg-[#B45309] disabled:opacity-50 transition-all cursor-pointer"
              >
                <ShoppingBag className="h-4 w-4" />
                Tambah ke Keranjang Sewa
              </button>

              <button
                type="button"
                disabled={checkingAvail || availableStock <= 0}
                onClick={() => handleAddToCart(true)}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-[#1B4332] bg-white px-5 py-3 text-sm font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white disabled:opacity-50 transition-colors cursor-pointer"
              >
                <CheckCircle2 className="h-4 w-4" />
                Lanjut ke Keranjang &amp; Checkout
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 pt-1">
              <ShieldCheck className="h-4 w-4 text-[#1B4332] shrink-0" />
              <span>
                Stok dikunci aman begitu Anda menyelesaikan konfirmasi booking.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
