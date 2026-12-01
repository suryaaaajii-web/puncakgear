export const GEAR_CATEGORIES = [
  "Tenda",
  "Carrier",
  "Sleeping System",
  "Alat Masak",
  "Sepatu & Apparel",
  "Penerangan",
  "Paket Bundling",
] as const;

export type GearCategory = (typeof GEAR_CATEGORIES)[number];

export const GEAR_CONDITIONS = ["Baru", "Sangat Baik", "Baik"] as const;

export const GUARANTEE_TYPES = [
  { value: "KTP", label: "KTP (Kartu Tanda Penduduk)" },
  { value: "KTM", label: "KTM (Kartu Tanda Mahasiswa)" },
  { value: "SIM", label: "SIM (Surat Izin Mengemudi)" },
] as const;

export const PICKUP_METHODS = [
  {
    value: "Ambil di Basecamp",
    label: "Ambil di Basecamp PuncakGear",
    description: "Jl. Kaliurang KM 9.5, Sleman, Yogyakarta (Gratis & cek alat langsung)",
  },
  {
    value: "Antar Kurir",
    label: "Antar Kurir Lokal",
    description: "Pengantaran area kota & basecamp pendakian terdekat (bayar di tempat / konfirmasi admin)",
  },
] as const;

export const BOOKING_STATUS_LABELS: Record<
  string,
  { label: string; badgeClass: string; description: string }
> = {
  PENDING: {
    label: "Menunggu Konfirmasi",
    badgeClass: "bg-amber-100 text-amber-800 border-amber-200",
    description: "Pesanan diterima dan sedang menunggu verifikasi admin.",
  },
  CONFIRMED: {
    label: "Dikonfirmasi",
    badgeClass: "bg-sky-100 text-sky-800 border-sky-200",
    description: "Pesanan terverifikasi dan alat sudah disiapkan untuk tanggal sewa.",
  },
  RENTED: {
    label: "Sedang Disewa",
    badgeClass: "bg-emerald-100 text-emerald-800 border-emerald-200",
    description: "Alat telah diserahkan ke penyewa dan sedang dalam masa sewa.",
  },
  COMPLETED: {
    label: "Selesai",
    badgeClass: "bg-slate-100 text-slate-700 border-slate-200",
    description: "Alat sudah dikembalikan dalam kondisi baik. Silakan beri ulasan!",
  },
  CANCELLED: {
    label: "Dibatalkan",
    badgeClass: "bg-rose-100 text-rose-700 border-rose-200",
    description: "Pesanan dibatalkan dan kuota stok telah dikembalikan.",
  },
};

export const ACTIVE_BOOKING_STATUSES = ["PENDING", "CONFIRMED", "RENTED"] as const;

export const DISCOUNT_THRESHOLD_DAYS = 3;
export const LONG_RENTAL_DISCOUNT_RATE = 0.1;

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDateID(dateInput: Date | string): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function parseSpecifications(raw: string): Record<string, string> {
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const result: Record<string, string> = {};
      for (const [k, v] of Object.entries(parsed)) {
        result[String(k)] = String(v);
      }
      return result;
    }
  } catch {
    // Fallback to key: value line parsing
    const result: Record<string, string> = {};
    for (const line of raw.split("\n")) {
      const idx = line.indexOf(":");
      if (idx > 0) {
        const key = line.slice(0, idx).trim();
        const val = line.slice(idx + 1).trim();
        if (key && val) result[key] = val;
      }
    }
    return result;
  }
  return {};
}
