"use client";

import { useState } from "react";
import {
  BarChart3,
  CheckCircle2,
  ClipboardList,
  Clock,
  Edit3,
  FileText,
  Loader2,
  Package,
  Plus,
  Search,
  Star,
  Trash2,
  TrendingUp,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import {
  BOOKING_STATUS_LABELS,
  formatDateID,
  formatRupiah,
  GEAR_CATEGORIES,
  GEAR_CONDITIONS,
  parseSpecifications,
} from "@/lib/constants";
import { StatusBadge } from "./StatusBadge";
import { InvoiceBooking, InvoiceModal } from "./InvoiceModal";
import { useToast } from "./ToastProvider";

export interface AdminGearItem {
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
  createdAt: string;
}

export interface AdminBookingItem extends InvoiceBooking {
  paymentProofUrl?: string | null;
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

export interface AdminKpis {
  totalRevenue: number;
  pendingBookings: number;
  activeRentedBookings: number;
  activeRentedUnits: number;
  totalGearCount: number;
  totalGearStock: number;
  totalBookingsCount: number;
}

export interface MonthlyPoint {
  key: string;
  label: string;
  revenue: number;
  bookingsCount: number;
}

interface SpecRow {
  key: string;
  value: string;
}

export function AdminClient({
  initialKpis,
  initialMonthlyTrend,
  initialGears,
  initialBookings,
}: {
  initialKpis: AdminKpis;
  initialMonthlyTrend: MonthlyPoint[];
  initialGears: AdminGearItem[];
  initialBookings: AdminBookingItem[];
}) {
  const { showToast } = useToast();

  const [kpis, setKpis] = useState<AdminKpis>(initialKpis);
  const [monthlyTrend, setMonthlyTrend] =
    useState<MonthlyPoint[]>(initialMonthlyTrend);
  const [gears, setGears] = useState<AdminGearItem[]>(initialGears);
  const [bookings, setBookings] = useState<AdminBookingItem[]>(initialBookings);

  const [activeTab, setActiveTab] = useState<"orders" | "gear">("orders");
  const [chartMetric, setChartMetric] = useState<"revenue" | "bookingsCount">(
    "revenue"
  );

  // Order filters
  const [orderStatusFilter, setOrderStatusFilter] = useState("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);
  const [invoiceBooking, setInvoiceBooking] = useState<InvoiceBooking | null>(
    null
  );

  // Gear filters & CRUD modal
  const [gearSearch, setGearSearch] = useState("");
  const [gearCategoryFilter, setGearCategoryFilter] = useState("Semua");
  const [gearModalOpen, setGearModalOpen] = useState(false);
  const [editingGear, setEditingGear] = useState<AdminGearItem | null>(null);
  const [savingGear, setSavingGear] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [deletingGearId, setDeletingGearId] = useState<string | null>(null);

  // Gear Form Fields
  const [formName, setFormName] = useState("");
  const [formBrand, setFormBrand] = useState("");
  const [formCategory, setFormCategory] = useState<string>(GEAR_CATEGORIES[0]);
  const [formCondition, setFormCondition] = useState<string>("Sangat Baik");
  const [formPrice, setFormPrice] = useState("25000");
  const [formStock, setFormStock] = useState("5");
  const [formImageUrl, setFormImageUrl] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formFeatured, setFormFeatured] = useState(false);
  const [formSpecs, setFormSpecs] = useState<SpecRow[]>([
    { key: "Berat", value: "" },
    { key: "Material", value: "" },
  ]);

  const refreshStats = async () => {
    try {
      const res = await fetch("/api/admin/stats", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setKpis(data.kpis);
      setMonthlyTrend(data.monthlyTrend);
    } catch {
      // ignore
    }
  };

  const openNewGearModal = () => {
    setEditingGear(null);
    setFormName("");
    setFormBrand("");
    setFormCategory(GEAR_CATEGORIES[0]);
    setFormCondition("Sangat Baik");
    setFormPrice("35000");
    setFormStock("5");
    setFormImageUrl("/images/gear-placeholder.svg");
    setFormDescription("");
    setFormFeatured(false);
    setFormSpecs([
      { key: "Kapasitas", value: "" },
      { key: "Berat", value: "" },
    ]);
    setGearModalOpen(true);
  };

  const openEditGearModal = (gear: AdminGearItem) => {
    setEditingGear(gear);
    setFormName(gear.name);
    setFormBrand(gear.brand);
    setFormCategory(gear.category);
    setFormCondition(gear.condition);
    setFormPrice(String(gear.pricePerDay));
    setFormStock(String(gear.stock));
    setFormImageUrl(gear.imageUrl);
    setFormDescription(gear.description);
    setFormFeatured(gear.isFeatured);
    const parsed = parseSpecifications(gear.specifications);
    const entries = Object.entries(parsed).map(([key, value]) => ({
      key,
      value,
    }));
    setFormSpecs(entries.length > 0 ? entries : [{ key: "Berat", value: "" }]);
    setGearModalOpen(true);
  };

  const handleGearImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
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
            ? "Ukuran file terlalu besar (maksimal 3 MB). Silakan perkecil gambar atau tempel URL."
            : data.error || "Gagal mengunggah gambar",
          "error"
        );
        return;
      }
      setFormImageUrl(data.url);
      showToast(
        data.storage === "base64"
          ? "Gambar alat berhasil disematkan sebagai Data URL (Base64)!"
          : "Gambar alat berhasil diunggah!",
        "success"
      );
    } catch {
      showToast("Gagal mengunggah gambar.", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveGear = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGear(true);
    try {
      const specsObject: Record<string, string> = {};
      for (const row of formSpecs) {
        if (row.key.trim() && row.value.trim()) {
          specsObject[row.key.trim()] = row.value.trim();
        }
      }

      const payload = {
        name: formName.trim(),
        brand: formBrand.trim(),
        category: formCategory,
        condition: formCondition,
        pricePerDay: Number(formPrice),
        stock: Number(formStock),
        imageUrl: formImageUrl.trim() || "/images/gear-placeholder.svg",
        description: formDescription.trim(),
        isFeatured: formFeatured,
        specifications: JSON.stringify(specsObject),
      };

      const url = editingGear ? `/api/gear/${editingGear.id}` : "/api/gear";
      const method = editingGear ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menyimpan data alat", "error");
        return;
      }

      const savedGear: AdminGearItem = {
        ...data.gear,
        createdAt: data.gear.createdAt ?? new Date().toISOString(),
      };

      if (editingGear) {
        setGears((prev) =>
          prev.map((g) => (g.id === savedGear.id ? savedGear : g))
        );
        showToast(`Alat "${savedGear.name}" berhasil diperbarui.`, "success");
      } else {
        setGears((prev) => [savedGear, ...prev]);
        showToast(`Alat "${savedGear.name}" berhasil ditambahkan.`, "success");
      }
      setGearModalOpen(false);
      await refreshStats();
    } catch {
      showToast("Terjadi kesalahan saat menyimpan alat.", "error");
    } finally {
      setSavingGear(false);
    }
  };

  const handleDeleteGear = async (gear: AdminGearItem) => {
    setDeletingGearId(gear.id);
    try {
      const res = await fetch(`/api/gear/${gear.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal menghapus alat", "error");
        return;
      }
      setGears((prev) => prev.filter((g) => g.id !== gear.id));
      showToast(`Alat "${gear.name}" berhasil dihapus.`, "info");
      await refreshStats();
    } catch {
      showToast("Terjadi kesalahan saat menghapus alat.", "error");
    } finally {
      setDeletingGearId(null);
    }
  };

  const handleUpdateOrderStatus = async (bookingId: string, status: string) => {
    setUpdatingOrderId(bookingId);
    try {
      const res = await fetch(`/api/bookings/${bookingId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal mengubah status pesanan", "error");
        return;
      }
      setBookings((prev) =>
        prev.map((b) => (b.id === bookingId ? { ...b, status } : b))
      );
      const label = BOOKING_STATUS_LABELS[status]?.label ?? status;
      showToast(`Status pesanan diubah menjadi "${label}".`, "success");
      await refreshStats();
    } catch {
      showToast("Gagal memperbarui status pesanan.", "error");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const maxChartVal = Math.max(
    1,
    ...monthlyTrend.map((m) =>
      chartMetric === "revenue" ? m.revenue : m.bookingsCount
    )
  );

  const filteredOrders = bookings.filter((b) => {
    if (orderStatusFilter !== "ALL" && b.status !== orderStatusFilter) {
      return false;
    }
    if (orderSearch.trim()) {
      const q = orderSearch.trim().toLowerCase();
      return (
        b.bookingCode.toLowerCase().includes(q) ||
        b.user.name.toLowerCase().includes(q) ||
        b.user.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredGears = gears.filter((g) => {
    if (gearCategoryFilter !== "Semua" && g.category !== gearCategoryFilter) {
      return false;
    }
    if (gearSearch.trim()) {
      const q = gearSearch.trim().toLowerCase();
      return (
        g.name.toLowerCase().includes(q) ||
        g.brand.toLowerCase().includes(q) ||
        g.category.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Admin Header */}
      <div className="no-print flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1B4332]/10 px-3 py-1 text-xs font-bold text-[#1B4332]">
            Panel Pemilik / Admin Basecamp
          </span>
          <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            Dashboard Manajemen PuncakGear
          </h1>
        </div>

        <button
          type="button"
          onClick={() => {
            setActiveTab("gear");
            openNewGearModal();
          }}
          className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#B45309] transition-colors cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Tambah Alat Baru
        </button>
      </div>

      {/* KPI CARDS */}
      <div className="no-print grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Pendapatan
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-[#1B4332]">
              <Wallet className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#1B4332]">
            {formatRupiah(kpis.totalRevenue)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dari pesanan terkonfirmasi &amp; selesai
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Menunggu Konfirmasi
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-[#D97706]">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-[#D97706]">
            {kpis.pendingBookings} Pesanan
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Perlu verifikasi &amp; persetujuan admin
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Alat Sedang Disewa
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-50 text-sky-700">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {kpis.activeRentedUnits} Unit
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Dalam {kpis.activeRentedBookings} transaksi aktif
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Katalog
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
              <Package className="h-5 w-5" />
            </div>
          </div>
          <p className="mt-3 text-2xl font-extrabold text-slate-900">
            {kpis.totalGearCount} Jenis Alat
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Total {kpis.totalGearStock} unit inventaris basecamp
          </p>
        </div>
      </div>

      {/* MONTHLY REVENUE & BOOKING TREND CHART */}
      <div className="no-print rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <BarChart3 className="h-5 w-5 text-[#1B4332]" />
            <div>
              <h2 className="text-base font-extrabold text-[#1E293B]">
                Tren Pesanan &amp; Pendapatan (6 Bulan Terakhir)
              </h2>
              <p className="text-xs text-slate-500">
                Data dihitung dinamis berdasarkan tanggal sewa transaksi
              </p>
            </div>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1">
            <button
              type="button"
              onClick={() => setChartMetric("revenue")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                chartMetric === "revenue"
                  ? "bg-[#1B4332] text-white"
                  : "text-slate-600"
              }`}
            >
              Pendapatan (Rp)
            </button>
            <button
              type="button"
              onClick={() => setChartMetric("bookingsCount")}
              className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer ${
                chartMetric === "bookingsCount"
                  ? "bg-[#D97706] text-white"
                  : "text-slate-600"
              }`}
            >
              Jumlah Pesanan
            </button>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-6 gap-3 sm:gap-5 items-end h-52 pt-6 border-b border-slate-200 pb-2">
          {monthlyTrend.map((point) => {
            const val =
              chartMetric === "revenue" ? point.revenue : point.bookingsCount;
            const heightPct = val > 0 ? Math.max(10, Math.round((val / maxChartVal) * 100)) : 4;
            return (
              <div
                key={point.key}
                className="flex flex-col items-center justify-end h-full group"
              >
                <span className="mb-1.5 text-[10px] sm:text-xs font-bold text-slate-700 text-center">
                  {chartMetric === "revenue"
                    ? val >= 1000
                      ? `${Math.round(val / 1000)}rb`
                      : "Rp0"
                    : `${val}x`}
                </span>
                <div className="w-full max-w-[56px] flex-1 flex items-end">
                  <div
                    style={{ height: `${heightPct}%` }}
                    title={`${point.label}: ${formatRupiah(point.revenue)} (${point.bookingsCount} pesanan)`}
                    className={`w-full rounded-t-xl transition-all duration-300 ${
                      val === 0
                        ? "bg-slate-200"
                        : chartMetric === "revenue"
                        ? "bg-[#1B4332] group-hover:bg-[#2D6A4F]"
                        : "bg-[#D97706] group-hover:bg-[#B45309]"
                    }`}
                  />
                </div>
                <span className="mt-2 text-[11px] font-semibold text-slate-500">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* TABS SWITCHER */}
      <div className="no-print flex items-center gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "orders"
              ? "border-[#1B4332] text-[#1B4332]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <ClipboardList className="h-4 w-4" />
          Kelola Pesanan ({bookings.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("gear")}
          className={`inline-flex items-center gap-2 border-b-2 px-5 py-3 text-sm font-bold transition-colors cursor-pointer ${
            activeTab === "gear"
              ? "border-[#1B4332] text-[#1B4332]"
              : "border-transparent text-slate-500 hover:text-slate-800"
          }`}
        >
          <Package className="h-4 w-4" />
          Kelola Alat ({gears.length})
        </button>
      </div>

      {/* TAB 1: KELOLA PESANAN */}
      {activeTab === "orders" && (
        <div className="no-print space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {[
                { key: "ALL", label: "Semua" },
                { key: "PENDING", label: "Menunggu" },
                { key: "CONFIRMED", label: "Dikonfirmasi" },
                { key: "RENTED", label: "Disewa" },
                { key: "COMPLETED", label: "Selesai" },
                { key: "CANCELLED", label: "Dibatalkan" },
              ].map((st) => (
                <button
                  key={st.key}
                  type="button"
                  onClick={() => setOrderStatusFilter(st.key)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                    orderStatusFilter === st.key
                      ? "bg-[#1B4332] text-white"
                      : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <div className="relative w-full md:w-72">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Cari kode booking atau nama..."
                className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-800 focus:border-[#1B4332] focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-4">
            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-12 text-center text-sm text-slate-500">
                Tidak ada pesanan yang cocok dengan filter ini.
              </div>
            ) : (
              filteredOrders.map((b) => (
                <div
                  key={b.id}
                  className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm space-y-4"
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className="text-base font-extrabold text-slate-900">
                          {b.bookingCode}
                        </span>
                        <StatusBadge status={b.status} />
                        <span className="text-xs text-slate-400">
                          • {formatDateID(b.startDate)} – {formatDateID(b.endDate)} (
                          {b.totalDays} hari)
                        </span>
                      </div>
                      <p className="text-xs text-slate-600">
                        Penyewa:{" "}
                        <strong className="text-slate-900">{b.user.name}</strong>{" "}
                        ({b.user.phone}) · {b.pickupMethod} · Jaminan{" "}
                        <strong>{b.guaranteeType}</strong>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setInvoiceBooking(b)}
                        className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                      >
                        <FileText className="h-3.5 w-3.5" />
                        Nota
                      </button>

                      {b.status !== "CANCELLED" && (
                        <div className="flex items-center gap-1.5">
                          <select
                            aria-label={`Ubah status ${b.bookingCode}`}
                            disabled={updatingOrderId === b.id}
                            value={b.status}
                            onChange={(e) =>
                              handleUpdateOrderStatus(b.id, e.target.value)
                            }
                            className="rounded-xl border border-[#1B4332]/40 bg-white px-3 py-2 text-xs font-bold text-[#1B4332] focus:border-[#1B4332] focus:outline-none cursor-pointer"
                          >
                            <option value="PENDING">Menunggu Konfirmasi</option>
                            <option value="CONFIRMED">Dikonfirmasi</option>
                            <option value="RENTED">Sedang Disewa</option>
                            <option value="COMPLETED">Selesai</option>
                            <option value="CANCELLED">Dibatalkan</option>
                          </select>
                          {updatingOrderId === b.id && (
                            <Loader2 className="h-4 w-4 animate-spin text-[#1B4332]" />
                          )}
                        </div>
                      )}

                      {b.status === "PENDING" && (
                        <button
                          type="button"
                          disabled={updatingOrderId === b.id}
                          onClick={() =>
                            handleUpdateOrderStatus(b.id, "CONFIRMED")
                          }
                          className="inline-flex items-center gap-1 rounded-xl bg-[#1B4332] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#2D6A4F] cursor-pointer"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Konfirmasi
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Items & Totals */}
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div className="flex flex-wrap gap-2">
                      {b.items.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center gap-2 rounded-xl border border-slate-100 bg-slate-50 px-3 py-1.5 text-xs"
                        >
                          <span className="font-bold text-[#1B4332]">
                            {item.quantity}x
                          </span>
                          <span className="font-semibold text-slate-800">
                            {item.gear.name}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="text-right shrink-0">
                      {b.discountAmount > 0 && (
                        <p className="text-[11px] font-semibold text-emerald-700">
                          Diskon 10%: -{formatRupiah(b.discountAmount)}
                        </p>
                      )}
                      <p className="text-base font-extrabold text-[#1B4332]">
                        {formatRupiah(b.totalPrice)}
                      </p>
                    </div>
                  </div>

                  {b.notes && (
                    <p className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      <strong>Catatan:</strong> {b.notes}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KELOLA ALAT (CRUD) */}
      {activeTab === "gear" && (
        <div className="no-print space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={gearSearch}
                  onChange={(e) => setGearSearch(e.target.value)}
                  placeholder="Cari nama atau merek alat..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs font-medium text-slate-800 focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              <select
                value={gearCategoryFilter}
                onChange={(e) => setGearCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 focus:border-[#1B4332] focus:outline-none"
              >
                <option value="Semua">Semua Kategori</option>
                {GEAR_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={openNewGearModal}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1B4332] px-4 py-2 text-xs font-bold text-white hover:bg-[#2D6A4F] cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              Tambah Alat
            </button>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200/80 bg-white shadow-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Alat &amp; Merek</th>
                  <th className="px-4 py-3 font-semibold">Kategori</th>
                  <th className="px-4 py-3 font-semibold">Kondisi</th>
                  <th className="px-4 py-3 font-semibold text-right">
                    Tarif/Hari
                  </th>
                  <th className="px-4 py-3 font-semibold text-center">Stok</th>
                  <th className="px-4 py-3 font-semibold text-center">
                    Unggulan
                  </th>
                  <th className="px-4 py-3 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredGears.map((gear) => (
                  <tr key={gear.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={gear.imageUrl || "/images/gear-placeholder.svg"}
                          alt={gear.name}
                          className="h-11 w-12 shrink-0 rounded-lg object-cover bg-slate-100"
                        />
                        <div>
                          <p className="font-bold text-slate-900">
                            {gear.name}
                          </p>
                          <p className="text-xs text-slate-500">{gear.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-[#1B4332]">
                        {gear.category}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-slate-600">
                      {gear.condition}
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-[#1B4332]">
                      {formatRupiah(gear.pricePerDay)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span
                        className={`rounded-lg px-2 py-0.5 text-xs font-bold ${
                          gear.stock > 0
                            ? "bg-slate-100 text-slate-800"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {gear.stock}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      {gear.isFeatured ? (
                        <Star className="mx-auto h-4 w-4 fill-amber-400 text-amber-400" />
                      ) : (
                        <span className="text-xs text-slate-300">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditGearModal(gear)}
                          title="Edit Alat"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-[#1B4332] cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          disabled={deletingGearId === gear.id}
                          onClick={() => handleDeleteGear(gear)}
                          title="Hapus Alat"
                          className="rounded-lg border border-rose-200 p-1.5 text-rose-600 hover:bg-rose-50 disabled:opacity-50 cursor-pointer"
                        >
                          {deletingGearId === gear.id ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ADD / EDIT GEAR MODAL */}
      {gearModalOpen && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-8 w-full max-w-2xl rounded-3xl bg-white p-6 sm:p-8 shadow-2xl border border-slate-200 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-extrabold text-[#1E293B]">
                {editingGear ? `Edit Alat: ${editingGear.name}` : "Tambah Alat Baru"}
              </h2>
              <button
                type="button"
                onClick={() => setGearModalOpen(false)}
                className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGear} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Nama Alat *
                  </label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="Contoh: Tenda Dome 4P Pro"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Merek / Brand *
                  </label>
                  <input
                    type="text"
                    required
                    value={formBrand}
                    onChange={(e) => setFormBrand(e.target.value)}
                    placeholder="Naturehike / Eiger / Consina"
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Kategori *
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  >
                    {GEAR_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Kondisi *
                  </label>
                  <select
                    value={formCondition}
                    onChange={(e) => setFormCondition(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  >
                    {GEAR_CONDITIONS.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Harga Sewa / Hari (Rp) *
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    step={500}
                    value={formPrice}
                    onChange={(e) => setFormPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-slate-600">
                    Total Stok (Unit) *
                  </label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={formStock}
                    onChange={(e) => setFormStock(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                  />
                </div>
              </div>

              {/* Image Upload or URL */}
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Foto Alat (Upload Gambar atau Input URL)
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3">
                  <img
                    src={formImageUrl || "/images/gear-placeholder.svg"}
                    alt="Preview"
                    className="h-16 w-20 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={formImageUrl}
                      onChange={(e) => setFormImageUrl(e.target.value)}
                      placeholder="/uploads/..., https://..., atau data:image/..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs focus:border-[#1B4332] focus:outline-none"
                    />
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-[#1B4332] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#2D6A4F]">
                      {uploadingImage ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      Unggah Gambar dari Komputer
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleGearImageUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-600">
                  Deskripsi Alat *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formDescription}
                  onChange={(e) => setFormDescription(e.target.value)}
                  placeholder="Jelaskan fitur, material, dan kecocokan medan pendakian..."
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#1B4332] focus:outline-none"
                />
              </div>

              {/* Dynamic Specifications */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase text-slate-600">
                    Spesifikasi Teknis
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setFormSpecs((prev) => [...prev, { key: "", value: "" }])
                    }
                    className="text-xs font-bold text-[#1B4332] hover:underline cursor-pointer"
                  >
                    + Tambah Baris Spek
                  </button>
                </div>
                <div className="space-y-2">
                  {formSpecs.map((row, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Label (mis: Berat)"
                        value={row.key}
                        onChange={(e) =>
                          setFormSpecs((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, key: e.target.value } : r
                            )
                          )
                        }
                        className="w-1/3 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-[#1B4332] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Nilai (mis: 1.8 kg)"
                        value={row.value}
                        onChange={(e) =>
                          setFormSpecs((prev) =>
                            prev.map((r, i) =>
                              i === idx ? { ...r, value: e.target.value } : r
                            )
                          )
                        }
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs focus:border-[#1B4332] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFormSpecs((prev) =>
                            prev.filter((_, i) => i !== idx)
                          )
                        }
                        className="rounded-lg p-1.5 text-slate-400 hover:text-rose-600"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2.5 cursor-pointer select-none pt-1">
                <input
                  type="checkbox"
                  checked={formFeatured}
                  onChange={(e) => setFormFeatured(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-[#1B4332]"
                />
                <span className="text-sm font-semibold text-slate-800">
                  Tampilkan sebagai Produk Unggulan di Beranda
                </span>
              </label>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setGearModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingGear}
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-6 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#B45309] disabled:opacity-60 cursor-pointer"
                >
                  {savingGear && <Loader2 className="h-4 w-4 animate-spin" />}
                  {editingGear ? "Simpan Perubahan" : "Simpan Alat Baru"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Invoice Modal */}
      <InvoiceModal
        booking={invoiceBooking}
        onClose={() => setInvoiceBooking(null)}
      />
    </div>
  );
}
