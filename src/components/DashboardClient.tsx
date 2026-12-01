"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Calendar,
  CheckCircle2,
  ClipboardList,
  FileText,
  Loader2,
  MapPin,
  Package,
  ShieldCheck,
  Star,
  XCircle,
} from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "./StatusBadge";
import { InvoiceBooking, InvoiceModal } from "./InvoiceModal";
import { useToast } from "./ToastProvider";

export interface DashboardBooking extends InvoiceBooking {
  reviews: Array<{
    id: string;
    gearId: string;
    rating: number;
    comment: string;
    createdAt: string;
  }>;
  items: Array<{
    id: string;
    gearId: string;
    quantity: number;
    pricePerDay: number;
    subtotal: number;
    gear: {
      id: string;
      name: string;
      slug: string;
      brand: string;
      category: string;
      imageUrl: string;
    };
  }>;
}

export function DashboardClient({
  userName,
  userRole,
  initialBookings,
  highlightedCode,
}: {
  userName: string;
  userRole: string;
  initialBookings: DashboardBooking[];
  highlightedCode?: string;
}) {
  const { showToast } = useToast();
  const [bookings, setBookings] = useState<DashboardBooking[]>(initialBookings);
  const [tab, setTab] = useState<"active" | "history" | "all">("active");
  const [invoiceBooking, setInvoiceBooking] = useState<InvoiceBooking | null>(
    null
  );
  const [cancellingId, setCancellingId] = useState<string | null>(null);
  const [confirmCancelId, setConfirmCancelId] = useState<string | null>(null);

  // Review state keyed by `${bookingId}:${gearId}`
  const [reviewForms, setReviewForms] = useState<
    Record<string, { rating: number; comment: string; open: boolean }>
  >({});
  const [submittingReviewKey, setSubmittingReviewKey] = useState<string | null>(
    null
  );

  const activeStatuses = new Set(["PENDING", "CONFIRMED", "RENTED"]);
  const filteredBookings = bookings.filter((b) => {
    if (tab === "active") return activeStatuses.has(b.status);
    if (tab === "history") return !activeStatuses.has(b.status);
    return true;
  });

  const activeCount = bookings.filter((b) => activeStatuses.has(b.status)).length;
  const completedCount = bookings.filter((b) => b.status === "COMPLETED").length;

  const handleCancelBooking = async (bookingId: string) => {
    setCancellingId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "CANCELLED" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal membatalkan pesanan", "error");
        return;
      }
      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId ? { ...b, status: "CANCELLED" } : b
        )
      );
      setConfirmCancelId(null);
      showToast(
        "Pesanan berhasil dibatalkan dan kuota stok telah dikembalikan.",
        "success"
      );
    } catch {
      showToast("Terjadi kesalahan saat membatalkan pesanan.", "error");
    } finally {
      setCancellingId(null);
    }
  };

  const handleSubmitReview = async (bookingId: string, gearId: string) => {
    const key = `${bookingId}:${gearId}`;
    const form = reviewForms[key] ?? { rating: 5, comment: "", open: true };
    if (form.comment.trim().length < 3) {
      showToast("Tuliskan komentar ulasan minimal 3 karakter.", "warning");
      return;
    }

    setSubmittingReviewKey(key);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          bookingId,
          gearId,
          rating: form.rating,
          comment: form.comment.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan ulasan", "error");
        return;
      }

      setBookings((prev) =>
        prev.map((b) =>
          b.id === bookingId
            ? {
                ...b,
                reviews: [
                  ...b.reviews,
                  {
                    id: data.review.id,
                    gearId,
                    rating: form.rating,
                    comment: form.comment.trim(),
                    createdAt: new Date().toISOString(),
                  },
                ],
              }
            : b
        )
      );
      showToast("Terima kasih! Ulasan Anda berhasil dipublikasikan.", "success");
    } catch {
      showToast("Gagal mengirim ulasan.", "error");
    } finally {
      setSubmittingReviewKey(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-3xl bg-[#1B4332] p-6 sm:p-8 text-white shadow-lg">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#FDE68A]">
            Dashboard Penyewa
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold">
            Halo, {userName}!
          </h1>
          <p className="mt-1 text-sm text-emerald-100/85">
            Pantau status pesanan, cetak nota booking, dan bagikan ulasan alat
            yang telah Anda gunakan.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {userRole === "ADMIN" && (
            <Link
              href="/admin"
              className="rounded-xl bg-white/15 px-4 py-2.5 text-sm font-bold text-white hover:bg-white/25 transition-colors"
            >
              Ke Panel Admin →
            </Link>
          )}
          <Link
            href="/katalog"
            className="rounded-xl bg-[#D97706] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#B45309] transition-colors"
          >
            + Sewa Alat Lagi
          </Link>
        </div>
      </div>

      {/* Highlight Success Banner */}
      {highlightedCode && (
        <div className="no-print flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-[#1B4332]">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
          <div>
            <p className="font-bold">
              Booking {highlightedCode} berhasil dibuat!
            </p>
            <p className="text-xs text-emerald-800">
              Admin kami akan segera memverifikasi pesanan Anda. Anda dapat
              mencetak nota booking kapan saja di bawah ini.
            </p>
          </div>
        </div>
      )}

      {/* Summary Stats & Tabs */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
          {[
            { key: "active", label: `Pesanan Aktif (${activeCount})` },
            { key: "history", label: `Riwayat (${bookings.length - activeCount})` },
            { key: "all", label: `Semua (${bookings.length})` },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key as "active" | "history" | "all")}
              className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                tab === t.key
                  ? "bg-[#1B4332] text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold text-slate-500">
          <span>{activeCount} pesanan aktif</span>
          <span>•</span>
          <span>{completedCount} perjalanan selesai</span>
        </div>
      </div>

      {/* Booking Cards */}
      <div className="no-print space-y-5">
        {filteredBookings.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white py-16 px-6 text-center">
            <ClipboardList className="mx-auto h-10 w-10 text-slate-300" />
            <p className="mt-3 text-base font-bold text-slate-800">
              Belum ada pesanan di tab ini
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Mulai jelajahi katalog alat gunung kami untuk merencanakan
              pendakian berikutnya.
            </p>
            <Link
              href="/katalog"
              className="mt-5 inline-block rounded-xl bg-[#1B4332] px-5 py-2.5 text-sm font-bold text-white"
            >
              Lihat Katalog Alat
            </Link>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking.id}
              className={`rounded-3xl border bg-white p-5 sm:p-6 shadow-sm space-y-5 ${
                highlightedCode === booking.bookingCode
                  ? "border-[#1B4332] ring-2 ring-[#1B4332]/20"
                  : "border-slate-200/80"
              }`}
            >
              {/* Card Top Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="text-base font-extrabold text-slate-900">
                    {booking.bookingCode}
                  </span>
                  <StatusBadge status={booking.status} />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInvoiceBooking(booking)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#1B4332] bg-white px-3.5 py-2 text-xs font-bold text-[#1B4332] hover:bg-[#1B4332] hover:text-white transition-colors cursor-pointer"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    Lihat / Cetak Nota
                  </button>

                  {booking.status === "PENDING" &&
                    (confirmCancelId === booking.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={cancellingId === booking.id}
                          onClick={() => handleCancelBooking(booking.id)}
                          className="inline-flex items-center gap-1 rounded-xl bg-rose-600 px-3 py-2 text-xs font-bold text-white hover:bg-rose-700 cursor-pointer"
                        >
                          {cancellingId === booking.id && (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          )}
                          Ya, Batalkan
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmCancelId(null)}
                          className="rounded-xl border border-slate-200 px-2.5 py-2 text-xs font-semibold text-slate-600"
                        >
                          Tidak
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmCancelId(booking.id)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-700 hover:bg-rose-100 transition-colors cursor-pointer"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Batalkan
                      </button>
                    ))}
                </div>
              </div>

              {/* Meta Details */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-2xl bg-slate-50 p-3.5 text-xs">
                <div className="flex items-center gap-2 text-slate-700">
                  <Calendar className="h-4 w-4 text-[#1B4332] shrink-0" />
                  <span>
                    <strong>
                      {formatDateID(booking.startDate)} –{" "}
                      {formatDateID(booking.endDate)}
                    </strong>{" "}
                    ({booking.totalDays} hari)
                  </span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <MapPin className="h-4 w-4 text-[#D97706] shrink-0" />
                  <span>{booking.pickupMethod}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-700">
                  <ShieldCheck className="h-4 w-4 text-[#1B4332] shrink-0" />
                  <span>Jaminan: {booking.guaranteeType}</span>
                </div>
              </div>

              {/* Rented Gear Items + Optional Review Box for COMPLETED */}
              <div className="divide-y divide-slate-100">
                {booking.items.map((item) => {
                  const existingReview = booking.reviews.find(
                    (r) => r.gearId === item.gearId
                  );
                  const reviewKey = `${booking.id}:${item.gearId}`;
                  const formState = reviewForms[reviewKey] ?? {
                    rating: 5,
                    comment: "",
                    open: false,
                  };

                  return (
                    <div key={item.id} className="py-3.5 space-y-3">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3 min-w-0">
                          <img
                            src={
                              item.gear.imageUrl ||
                              "/images/gear-placeholder.svg"
                            }
                            alt={item.gear.name}
                            className="h-14 w-16 shrink-0 rounded-xl object-cover bg-slate-100"
                          />
                          <div className="min-w-0">
                            <Link
                              href={`/alat/${item.gear.slug}`}
                              className="block truncate text-sm font-bold text-slate-900 hover:text-[#1B4332]"
                            >
                              {item.gear.name}
                            </Link>
                            <p className="text-xs text-slate-500">
                              {item.quantity} unit ×{" "}
                              {formatRupiah(item.pricePerDay)} ×{" "}
                              {booking.totalDays} hari
                            </p>
                          </div>
                        </div>

                        <div className="text-right shrink-0">
                          <p className="text-sm font-bold text-slate-900">
                            {formatRupiah(item.subtotal)}
                          </p>
                          {booking.status === "COMPLETED" && !existingReview && (
                            <button
                              type="button"
                              onClick={() =>
                                setReviewForms((prev) => ({
                                  ...prev,
                                  [reviewKey]: {
                                    ...formState,
                                    open: !formState.open,
                                  },
                                }))
                              }
                              className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#D97706] hover:underline cursor-pointer"
                            >
                              <Star className="h-3.5 w-3.5" />
                              {formState.open ? "Tutup Form" : "Beri Ulasan"}
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Existing Review Display */}
                      {existingReview && (
                        <div className="rounded-xl bg-amber-50/70 border border-amber-100 px-3.5 py-2.5 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-amber-800">
                            <span>Ulasan Anda:</span>
                            <div className="flex items-center">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3.5 w-3.5 ${
                                    s <= existingReview.rating
                                      ? "fill-amber-400 text-amber-400"
                                      : "text-slate-300"
                                  }`}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="mt-1 text-slate-700">
                            {existingReview.comment}
                          </p>
                        </div>
                      )}

                      {/* Leave Review Form */}
                      {booking.status === "COMPLETED" &&
                        !existingReview &&
                        formState.open && (
                          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700">
                                Rating Alat:
                              </span>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() =>
                                      setReviewForms((prev) => ({
                                        ...prev,
                                        [reviewKey]: {
                                          ...formState,
                                          rating: star,
                                        },
                                      }))
                                    }
                                    className="p-0.5 cursor-pointer"
                                  >
                                    <Star
                                      className={`h-5 w-5 ${
                                        star <= formState.rating
                                          ? "fill-amber-400 text-amber-400"
                                          : "text-slate-300"
                                      }`}
                                    />
                                  </button>
                                ))}
                              </div>
                            </div>

                            <textarea
                              rows={2}
                              value={formState.comment}
                              onChange={(e) =>
                                setReviewForms((prev) => ({
                                  ...prev,
                                  [reviewKey]: {
                                    ...formState,
                                    comment: e.target.value,
                                  },
                                }))
                              }
                              placeholder={`Bagikan pengalaman memakai ${item.gear.name}...`}
                              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#1B4332] focus:outline-none"
                            />

                            <div className="flex justify-end">
                              <button
                                type="button"
                                disabled={submittingReviewKey === reviewKey}
                                onClick={() =>
                                  handleSubmitReview(booking.id, item.gearId)
                                }
                                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#2D6A4F] disabled:opacity-60 cursor-pointer"
                              >
                                {submittingReviewKey === reviewKey && (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                )}
                                Kirim Ulasan
                              </button>
                            </div>
                          </div>
                        )}
                    </div>
                  );
                })}
              </div>

              {/* Card Footer Totals */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <Package className="h-4 w-4 text-slate-400" />
                  <span>
                    {booking.items.reduce((s, i) => s + i.quantity, 0)} unit total
                  </span>
                  {booking.discountAmount > 0 && (
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-semibold text-emerald-700">
                      Hemat Diskon 10% (-{formatRupiah(booking.discountAmount)})
                    </span>
                  )}
                </div>

                <div className="text-right">
                  <span className="text-xs text-slate-500 mr-2">
                    Total Pembayaran:
                  </span>
                  <span className="text-lg font-extrabold text-[#1B4332]">
                    {formatRupiah(booking.totalPrice)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Printable Invoice Modal */}
      <InvoiceModal
        booking={invoiceBooking}
        onClose={() => setInvoiceBooking(null)}
      />
    </div>
  );
}
