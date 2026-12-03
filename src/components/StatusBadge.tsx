import React from "react";
import { Category, ReportStatus, Urgency } from "@prisma/client";
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Droplets,
  Lightbulb,
  Loader2,
  ShieldAlert,
  Trash2,
  TrafficCone,
  XCircle,
} from "lucide-react";
import {
  CATEGORY_LABELS,
  STATUS_LABELS,
  URGENCY_LABELS,
} from "@/lib/constants";

const STATUS_STYLES: Record<
  ReportStatus,
  { badge: string; dot: string; icon: React.ReactNode }
> = {
  MENUNGGU: {
    badge: "bg-amber-50 text-amber-800 border-amber-300",
    dot: "bg-amber-500",
    icon: <Clock className="h-3.5 w-3.5 text-amber-600" />,
  },
  DIPROSES: {
    badge: "bg-blue-50 text-blue-800 border-blue-300",
    dot: "bg-blue-600",
    icon: <Loader2 className="h-3.5 w-3.5 text-blue-600" />,
  },
  SELESAI: {
    badge: "bg-emerald-50 text-emerald-800 border-emerald-300",
    dot: "bg-emerald-600",
    icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
  },
  DITOLAK: {
    badge: "bg-rose-50 text-rose-800 border-rose-300",
    dot: "bg-rose-600",
    icon: <XCircle className="h-3.5 w-3.5 text-rose-600" />,
  },
};

export function StatusBadge({
  status,
  size = "sm",
}: {
  status: ReportStatus;
  size?: "sm" | "md";
}) {
  const style = STATUS_STYLES[status];
  const padding =
    size === "md" ? "px-3 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-bold tracking-wide uppercase ${padding} ${style.badge}`}
    >
      <span className={`h-2 w-2 rounded-full ${style.dot}`} />
      {STATUS_LABELS[status]}
    </span>
  );
}

const URGENCY_STYLES: Record<Urgency, string> = {
  RENDAH: "bg-slate-100 text-slate-700 border-slate-200",
  SEDANG: "bg-amber-50 text-amber-700 border-amber-200",
  TINGGI: "bg-rose-50 text-rose-700 border-rose-200",
};

export function UrgencyBadge({ urgency }: { urgency: Urgency }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${URGENCY_STYLES[urgency]}`}
    >
      <AlertTriangle className="h-3 w-3" />
      Urgensi {URGENCY_LABELS[urgency]}
    </span>
  );
}

const CATEGORY_ICONS: Record<Category, React.ReactNode> = {
  JALAN_TROTOAR: <TrafficCone className="h-3.5 w-3.5 text-[#0F4C5C]" />,
  PENERANGAN: <Lightbulb className="h-3.5 w-3.5 text-[#0F4C5C]" />,
  AIR_SANITASI: <Droplets className="h-3.5 w-3.5 text-[#0F4C5C]" />,
  GEDUNG_FASILITAS: <Building2 className="h-3.5 w-3.5 text-[#0F4C5C]" />,
  KEBERSIHAN: <Trash2 className="h-3.5 w-3.5 text-[#0F4C5C]" />,
  KEAMANAN: <ShieldAlert className="h-3.5 w-3.5 text-[#0F4C5C]" />,
};

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700">
      {CATEGORY_ICONS[category]}
      {CATEGORY_LABELS[category]}
    </span>
  );
}
