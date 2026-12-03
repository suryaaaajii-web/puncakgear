import { Category, ReportStatus, Urgency } from "@prisma/client";

export const CATEGORY_LABELS: Record<Category, string> = {
  JALAN_TROTOAR: "Jalan & Trotoar",
  PENERANGAN: "Penerangan Jalan",
  AIR_SANITASI: "Air & Sanitasi",
  GEDUNG_FASILITAS: "Gedung & Fasilitas Umum",
  KEBERSIHAN: "Kebersihan & Sampah",
  KEAMANAN: "Keamanan & Rambu",
};

export const CATEGORY_OPTIONS: { value: Category; label: string; description: string }[] = [
  {
    value: "JALAN_TROTOAR",
    label: "Jalan & Trotoar",
    description: "Jalan berlubang, aspal rusak, trotoar ambles, atau akses disabilitas.",
  },
  {
    value: "PENERANGAN",
    label: "Penerangan Jalan",
    description: "Lampu PJU padam, kabel menjuntai, atau tiang lampu rusak.",
  },
  {
    value: "AIR_SANITASI",
    label: "Air & Sanitasi",
    description: "Drainase tersumbat, banjir lokal, pipa bocor, atau fasilitas air publik.",
  },
  {
    value: "GEDUNG_FASILITAS",
    label: "Gedung & Fasilitas Umum",
    description: "Halte, taman kota, puskesmas, balai warga, atau bangku taman rusak.",
  },
  {
    value: "KEBERSIHAN",
    label: "Kebersihan & Sampah",
    description: "Tumpukan sampah liar, TPS penuh, atau kebersihan area publik.",
  },
  {
    value: "KEAMANAN",
    label: "Keamanan & Rambu",
    description: "Rambu lalu lintas rusak, cermin tikungan miring, atau pagar pengaman.",
  },
];

export const STATUS_LABELS: Record<ReportStatus, string> = {
  MENUNGGU: "Menunggu",
  DIPROSES: "Diproses",
  SELESAI: "Selesai",
  DITOLAK: "Ditolak",
};

export const STATUS_DESCRIPTIONS: Record<ReportStatus, string> = {
  MENUNGGU: "Laporan masuk dan menunggu verifikasi petugas.",
  DIPROSES: "Laporan sedang ditindaklanjuti di lapangan.",
  SELESAI: "Perbaikan telah selesai dilaksanakan.",
  DITOLAK: "Laporan tidak dapat diproses atau di luar kewenangan.",
};

export const URGENCY_LABELS: Record<Urgency, string> = {
  RENDAH: "Rendah",
  SEDANG: "Sedang",
  TINGGI: "Tinggi",
};

export function formatDateId(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

export function formatDateTimeId(dateInput: Date | string): string {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}
