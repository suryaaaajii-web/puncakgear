"use client";

import { Mountain, Printer, X } from "lucide-react";
import { formatDateID, formatRupiah } from "@/lib/constants";
import { StatusBadge } from "./StatusBadge";

export interface InvoiceBooking {
  id: string;
  bookingCode: string;
  startDate: string;
  endDate: string;
  totalDays: number;
  discountAmount: number;
  totalPrice: number;
  guaranteeType: string;
  pickupMethod: string;
  notes?: string | null;
  status: string;
  createdAt: string;
  user: {
    name: string;
    email: string;
    phone: string;
  };
  items: Array<{
    id: string;
    quantity: number;
    pricePerDay: number;
    subtotal: number;
    gear: {
      name: string;
      brand: string;
      category: string;
    };
  }>;
}

export function InvoiceModal({
  booking,
  onClose,
}: {
  booking: InvoiceBooking | null;
  onClose: () => void;
}) {
  if (!booking) return null;

  const grossTotal = booking.items.reduce((sum, i) => sum + i.subtotal, 0);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto print-container">
      <div className="relative w-full max-w-2xl rounded-2xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 print-container">
        {/* Top Action Bar (hidden on print) */}
        <div className="no-print mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 className="text-base font-bold text-slate-800">
            Nota Booking Resmi
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1B4332] px-4 py-2 text-xs font-semibold text-white hover:bg-[#2D6A4F] transition-colors"
            >
              <Printer className="h-4 w-4" />
              Cetak Nota / PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Nota"
              className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Invoice Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1B4332] text-white">
              <Mountain className="h-6 w-6 text-[#FDE68A]" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-[#1B4332]">
                Puncak<span className="text-[#D97706]">Gear</span>
              </h1>
              <p className="text-xs text-slate-500">
                Basecamp: Jl. Kaliurang KM 9.5, Sleman, Yogyakarta
              </p>
              <p className="text-xs text-slate-500">WA: 0812-3456-7890</p>
            </div>
          </div>

          <div className="sm:text-right space-y-1">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Kode Booking
            </p>
            <p className="text-lg font-extrabold text-slate-900">
              {booking.bookingCode}
            </p>
            <StatusBadge status={booking.status} />
          </div>
        </div>

        {/* Customer & Rental Info */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Data Penyewa
            </p>
            <p className="font-bold text-slate-900">{booking.user.name}</p>
            <p className="text-slate-600">{booking.user.email}</p>
            <p className="text-slate-600">{booking.user.phone}</p>
          </div>

          <div className="space-y-1 sm:text-right">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Detail Sewa
            </p>
            <p className="font-semibold text-slate-900">
              {formatDateID(booking.startDate)} – {formatDateID(booking.endDate)}{" "}
              <span className="text-[#1B4332]">({booking.totalDays} hari)</span>
            </p>
            <p className="text-slate-600">
              Pengambilan: <span className="font-medium">{booking.pickupMethod}</span>
            </p>
            <p className="text-slate-600">
              Jaminan: <span className="font-medium">{booking.guaranteeType} Asli</span>
            </p>
          </div>
        </div>

        {/* Itemized Table */}
        <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Alat Pendakian</th>
                <th className="px-4 py-3 font-semibold text-center">Qty</th>
                <th className="px-4 py-3 font-semibold text-right">Harga/Hari</th>
                <th className="px-4 py-3 font-semibold text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {booking.items.map((item) => (
                <tr key={item.id}>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">
                      {item.gear.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      {item.gear.brand} · {item.gear.category}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-center font-medium text-slate-700">
                    {item.quantity}x
                  </td>
                  <td className="px-4 py-3 text-right text-slate-600">
                    {formatRupiah(item.pricePerDay)}
                  </td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">
                    {formatRupiah(item.subtotal)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Summary Totals */}
        <div className="mt-5 flex flex-col items-end space-y-1.5 text-sm">
          <div className="flex w-full sm:w-72 justify-between text-slate-600">
            <span>Subtotal ({booking.totalDays} hari)</span>
            <span>{formatRupiah(grossTotal)}</span>
          </div>
          {booking.discountAmount > 0 && (
            <div className="flex w-full sm:w-72 justify-between text-emerald-700 font-medium">
              <span>Diskon Sewa &gt; 3 Hari (10%)</span>
              <span>- {formatRupiah(booking.discountAmount)}</span>
            </div>
          )}
          <div className="flex w-full sm:w-72 justify-between border-t border-slate-200 pt-2 text-base font-extrabold text-[#1B4332]">
            <span>Total Pembayaran</span>
            <span>{formatRupiah(booking.totalPrice)}</span>
          </div>
        </div>

        {booking.notes && (
          <div className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-600">
            <span className="font-semibold text-slate-800">Catatan Penyewa:</span>{" "}
            {booking.notes}
          </div>
        )}

        <div className="mt-6 border-t border-dashed border-slate-200 pt-4 text-center text-xs text-slate-400">
          Harap tunjukkan Nota Booking ini dan kartu jaminan ({booking.guaranteeType} asli)
          saat serah terima alat. Terima kasih telah menyewa di PuncakGear!
        </div>
      </div>
    </div>
  );
}
