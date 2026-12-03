import React from "react";
import Link from "next/link";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-[#0F4C5C] text-slate-100">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <Logo variant="light" size="md" />
            <p className="mt-3 text-sm text-slate-200/90 leading-relaxed max-w-sm">
              Portal pengaduan masyarakat dan pelacakan perbaikan fasilitas
              publik secara transparan, akuntabel, dan real-time.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Navigasi Cepat
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <Link
                  href="/"
                  className="text-slate-100 hover:text-white hover:underline"
                >
                  Beranda & Feed Laporan
                </Link>
              </li>
              <li>
                <Link
                  href="/lapor"
                  className="text-slate-100 hover:text-white hover:underline"
                >
                  Buat Laporan Baru
                </Link>
              </li>
              <li>
                <Link
                  href="/lacak"
                  className="text-slate-100 hover:text-white hover:underline"
                >
                  Lacak Kode Tiket
                </Link>
              </li>
              <li>
                <Link
                  href="/laporan-saya"
                  className="text-slate-100 hover:text-white hover:underline"
                >
                  Laporan Saya
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Komitmen Layanan Publik
            </h3>
            <p className="mt-3 text-sm text-slate-200/90 leading-relaxed">
              Setiap laporan memperoleh kode tiket unik dan riwayat tindak
              lanjut resmi yang dapat dipantau oleh seluruh warga.
            </p>
            <p className="mt-3 text-xs text-slate-300">
              Layanan Pengaduan Terbuka · Dukungan Warga & Petugas Lapangan
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-white/15 pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-300">
          <p>© {new Date().getFullYear()} ReporTrack. Portal Transparansi Fasilitas Publik.</p>
          <p>Dibangun dengan semangat Civic Tech Indonesia.</p>
        </div>
      </div>
    </footer>
  );
}
