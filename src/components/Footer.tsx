import Link from "next/link";
import { MapPin, Mountain, Phone, Clock } from "lucide-react";

export function Footer() {
  return (
    <footer className="no-print mt-auto bg-[#1B4332] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
                <Mountain className="h-5 w-5 text-[#FDE68A]" />
              </div>
              <span className="text-xl font-extrabold tracking-tight text-white">
                Puncak<span className="text-[#F59E0B]">Gear</span>
              </span>
            </div>
            <p className="max-w-md text-sm text-emerald-100/80 leading-relaxed">
              Platform penyewaan perlengkapan mendaki gunung dan camping terpercaya.
              Semua alat selalu dicuci, disterilkan, dan dicek kelayakannya sebelum
              menemani perjalanan Anda ke puncak.
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FDE68A]">
              Jelajahi
            </h3>
            <ul className="space-y-2 text-sm text-emerald-100/85">
              <li>
                <Link href="/katalog" className="hover:text-white transition-colors">
                  Semua Katalog Alat
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?category=Tenda"
                  className="hover:text-white transition-colors"
                >
                  Sewa Tenda Gunung
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?category=Carrier"
                  className="hover:text-white transition-colors"
                >
                  Sewa Carrier & Tas
                </Link>
              </li>
              <li>
                <Link
                  href="/katalog?category=Paket+Bundling"
                  className="hover:text-white transition-colors"
                >
                  Paket Hemat Bundling
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#FDE68A]">
              Basecamp & Layanan
            </h3>
            <ul className="space-y-2.5 text-sm text-emerald-100/85">
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 text-[#F59E0B] shrink-0 mt-0.5" />
                <span>Jl. Kaliurang KM 9.5, Sleman, Yogyakarta</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#F59E0B] shrink-0" />
                <span>0812-3456-7890 (WhatsApp Basecamp)</span>
              </li>
              <li className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-[#F59E0B] shrink-0" />
                <span>Buka Setiap Hari: 06.00 – 22.00 WIB</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-emerald-100/70">
          <p>© {new Date().getFullYear()} PuncakGear Indonesia. Siap Mendaki Tanpa Ribet.</p>
          <p>Promo Otomatis: Sewa &gt; 3 hari langsung diskon 10%</p>
        </div>
      </div>
    </footer>
  );
}
