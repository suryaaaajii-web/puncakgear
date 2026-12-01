import Link from "next/link";
import {
  ArrowRight,
  Backpack,
  BedDouble,
  CalendarCheck2,
  CheckCircle2,
  Flame,
  Flashlight,
  Footprints,
  MapPinned,
  Package,
  ShieldCheck,
  Sparkles,
  Star,
  Tent,
} from "lucide-react";
import { GEAR_CATEGORIES } from "@/lib/constants";
import { getCategoryCounts, queryGearCatalog } from "@/lib/gear-queries";
import { GearCard } from "@/components/GearCard";
import { HeroSearchForm } from "@/components/HeroSearchForm";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS: Record<string, React.ReactNode> = {
  Tenda: <Tent className="h-6 w-6" />,
  Carrier: <Backpack className="h-6 w-6" />,
  "Sleeping System": <BedDouble className="h-6 w-6" />,
  "Alat Masak": <Flame className="h-6 w-6" />,
  "Sepatu & Apparel": <Footprints className="h-6 w-6" />,
  Penerangan: <Flashlight className="h-6 w-6" />,
  "Paket Bundling": <Package className="h-6 w-6" />,
};

export default async function HomePage() {
  const [featuredResult, bundleResult, categoryCounts] = await Promise.all([
    queryGearCatalog({ featured: true, limit: 6, sort: "rating" }),
    queryGearCatalog({ category: "Paket Bundling", limit: 4 }),
    getCategoryCounts(),
  ]);

  const steps = [
    {
      num: "01",
      title: "Pilih Alat & Tanggal",
      desc: "Tentukan tanggal pendakian Anda. Sistem otomatis menghitung sisa stok yang tersedia secara real-time.",
      icon: <CalendarCheck2 className="h-6 w-6 text-[#D97706]" />,
    },
    {
      num: "02",
      title: "Checkout & Jaminan",
      desc: "Sewa lebih dari 3 hari langsung dapat diskon 10%. Pilih jaminan identitas (KTP/KTM/SIM) & metode ambil.",
      icon: <ShieldCheck className="h-6 w-6 text-[#D97706]" />,
    },
    {
      num: "03",
      title: "Ambil di Basecamp / Kurir",
      desc: "Cek alat bersama tim kami di Basecamp atau pesan antar kurir lokal sebelum berangkat ke jalur pendakian.",
      icon: <MapPinned className="h-6 w-6 text-[#D97706]" />,
    },
    {
      num: "04",
      title: "Kembalikan & Beri Ulasan",
      desc: "Setelah turun gunung, kembalikan alat dengan mudah lalu bagikan ulasan pengalaman Anda untuk pendaki lain.",
      icon: <Star className="h-6 w-6 text-[#D97706]" />,
    },
  ];

  return (
    <div className="pb-16">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-[#1B4332]">
        <div
          className="absolute inset-0 bg-cover bg-center opacity-45"
          style={{ backgroundImage: "url('/images/hero-mountain.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#1B4332]/85 via-[#1B4332]/75 to-[#1B4332]" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-[#FDE68A] backdrop-blur-sm border border-white/15">
              <Sparkles className="h-3.5 w-3.5" />
              Promo Pendakian: Sewa &gt; 3 Hari Otomatis Diskon 10%
            </span>
            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-tight">
              Sewa Alat Mendaki Gunung,{" "}
              <span className="text-[#F59E0B]">Siap Berangkat</span> Tanpa Ribet.
            </h1>
            <p className="mt-4 text-base sm:text-lg text-emerald-50/90 leading-relaxed max-w-2xl">
              Cek stok tanggal secara real-time, pilih perlengkapan gunung
              bersih terawat dari brand terpercaya, dan cetak nota booking dalam
              hitungan menit.
            </p>
          </div>

          <HeroSearchForm />

          <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-medium text-emerald-100/90">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#F59E0B]" />
              Anti Over-Booking Real-Time
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#F59E0B]" />
              Alat Steril &amp; Siap Pakai
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#F59E0B]" />
              Jaminan Fleksibel (KTP / KTM / SIM)
            </span>
          </div>
        </div>
      </section>

      {/* CATEGORIES SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              Kategori Perlengkapan
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1E293B]">
              Cari Sesuai Kebutuhan Pendakian
            </h2>
          </div>
          <Link
            href="/katalog"
            className="hidden sm:inline-flex items-center gap-1 text-sm font-bold text-[#1B4332] hover:text-[#D97706] transition-colors"
          >
            Semua Katalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-7">
          {GEAR_CATEGORIES.map((category) => (
            <Link
              key={category}
              href={`/katalog?category=${encodeURIComponent(category)}`}
              className="group flex flex-col items-center justify-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm transition-all hover:-translate-y-0.5 hover:border-[#1B4332]/40 hover:shadow-md"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#1B4332]/10 text-[#1B4332] group-hover:bg-[#1B4332] group-hover:text-white transition-colors">
                {CATEGORY_ICONS[category] ?? <Package className="h-6 w-6" />}
              </div>
              <span className="mt-3 text-xs font-bold text-slate-800 group-hover:text-[#1B4332]">
                {category}
              </span>
              <span className="mt-0.5 text-[11px] text-slate-500">
                {categoryCounts[category] ?? 0} item
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* FEATURED GEAR SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
              Pilihan Favorit Pendaki
            </p>
            <h2 className="mt-1 text-2xl font-extrabold text-[#1E293B]">
              Alat Unggulan PuncakGear
            </h2>
          </div>
          <Link
            href="/katalog"
            className="inline-flex items-center gap-1 text-sm font-bold text-[#1B4332] hover:text-[#D97706] transition-colors"
          >
            Lihat Semua
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredResult.items.map((gear) => (
            <GearCard key={gear.id} gear={gear} />
          ))}
        </div>
      </section>

      {/* PAKET HEMAT PENDAKIAN SECTION */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="overflow-hidden rounded-3xl bg-[#1B4332] text-white shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="p-8 sm:p-10 lg:col-span-7 flex flex-col justify-center">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-[#D97706] px-3 py-1 text-xs font-bold text-white">
                <Package className="h-3.5 w-3.5" />
                Paket Hemat Pendakian
              </span>
              <h2 className="mt-4 text-2xl sm:text-3xl font-extrabold leading-tight">
                Lebih Hemat dengan Paket Bundling Lengkap
              </h2>
              <p className="mt-3 text-sm sm:text-base text-emerald-100/85 leading-relaxed">
                Tidak perlu repot memilih satu per satu! Paket Solo Hiker dan
                Paket Berdua sudah mencakup tenda, carrier, sleeping system,
                kompor nesting, hingga headlamp dengan tarif bundling lebih
                hemat hingga 20% — ditambah ekstra diskon 10% untuk sewa lebih
                dari 3 hari.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bundleResult.items.map((bundle) => (
                  <Link
                    key={bundle.id}
                    href={`/alat/${bundle.slug}`}
                    className="group rounded-2xl bg-white/10 p-4 border border-white/15 hover:bg-white/15 transition-colors"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#FDE68A]">
                        {bundle.brand}
                      </span>
                      <span className="text-xs text-emerald-100/80">
                        Stok {bundle.stock} set
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-white group-hover:text-[#FDE68A] transition-colors">
                      {bundle.name}
                    </h3>
                    <p className="mt-2 text-sm font-extrabold text-[#F59E0B]">
                      Rp {bundle.pricePerDay.toLocaleString("id-ID")}{" "}
                      <span className="text-xs font-normal text-emerald-100">
                        / hari
                      </span>
                    </p>
                  </Link>
                ))}
              </div>

              <div className="mt-6">
                <Link
                  href="/katalog?category=Paket+Bundling"
                  className="inline-flex items-center gap-2 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#B45309] transition-colors"
                >
                  Jelajahi Semua Paket Bundling
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            <div className="relative min-h-[260px] lg:col-span-5">
              <img
                src="/images/bundle-adventure.jpg"
                alt="Paket Hemat Pendakian PuncakGear"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#1B4332]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#1B4332]/60" />
            </div>
          </div>
        </div>
      </section>

      {/* 4 STEPS GUIDE */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-[#D97706]">
            Panduan Penyewaan
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#1E293B]">
            4 Langkah Mudah Menyewa di PuncakGear
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Proses transparan mulai dari cek ketersediaan tanggal hingga cetak
            nota booking.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step) => (
            <div
              key={step.num}
              className="relative rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 border border-amber-100">
                  {step.icon}
                </div>
                <span className="text-2xl font-extrabold text-slate-200">
                  {step.num}
                </span>
              </div>
              <h3 className="mt-4 text-base font-bold text-[#1E293B]">
                {step.title}
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
