"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  Mountain,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth } from "./AuthProvider";
import { useCart } from "./CartProvider";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { totalItemsCount, hydrated } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { href: "/", label: "Beranda" },
    { href: "/katalog", label: "Katalog Alat" },
    {
      href: "/katalog?category=Paket+Bundling",
      label: "Paket Hemat",
    },
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href.includes("?")) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#1B4332] text-white shadow-sm transition-transform group-hover:scale-105">
            <Mountain className="h-5 w-5 text-[#FDE68A]" />
          </div>
          <div className="leading-tight">
            <span className="text-lg font-extrabold tracking-tight text-[#1B4332]">
              Puncak<span className="text-[#D97706]">Gear</span>
            </span>
            <p className="hidden sm:block text-[10px] font-medium text-slate-500">
              Sewa Alat Gunung & Camping
            </p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                isActive(link.href)
                  ? "bg-[#1B4332]/10 text-[#1B4332]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#1B4332]"
              }`}
            >
              {link.label}
            </Link>
          ))}
          {user && (
            <Link
              href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
                pathname.startsWith("/dashboard") || pathname.startsWith("/admin")
                  ? "bg-[#1B4332]/10 text-[#1B4332]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-[#1B4332]"
              }`}
            >
              {user.role === "ADMIN" ? (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#D97706]" />
                  Panel Admin
                </>
              ) : (
                <>
                  <LayoutDashboard className="h-4 w-4 text-[#1B4332]" />
                  Pesanan Saya
                </>
              )}
            </Link>
          )}
        </nav>

        {/* Desktop Actions */}
        <div className="flex items-center gap-2.5">
          <Link
            href="/keranjang"
            aria-label="Keranjang Sewa"
            className="relative flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-[#1B4332]/40 hover:text-[#1B4332] transition-colors"
          >
            <ShoppingBag className="h-4 w-4 text-[#1B4332]" />
            <span className="hidden sm:inline">Keranjang</span>
            {hydrated && totalItemsCount > 0 && (
              <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#D97706] px-1.5 text-[11px] font-bold text-white">
                {totalItemsCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                className="flex items-center gap-2 rounded-xl bg-slate-100 px-3 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-200 transition-colors"
              >
                <User className="h-4 w-4 text-[#1B4332]" />
                <span className="max-w-[130px] truncate">{user.name}</span>
                {user.role === "ADMIN" && (
                  <span className="rounded bg-[#1B4332] px-1.5 py-0.5 text-[10px] font-bold text-white">
                    ADMIN
                  </span>
                )}
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Keluar"
                className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 transition-colors"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2">
              <Link
                href="/login"
                className="rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#D97706] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#B45309] transition-colors"
              >
                Daftar
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle Menu"
            className="md:hidden rounded-xl border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            >
              <Compass className="h-4 w-4 text-[#1B4332]" />
              {link.label}
            </Link>
          ))}

          {user ? (
            <>
              <Link
                href={user.role === "ADMIN" ? "/admin" : "/dashboard"}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#1B4332] bg-[#1B4332]/5"
              >
                {user.role === "ADMIN" ? (
                  <ShieldCheck className="h-4 w-4 text-[#D97706]" />
                ) : (
                  <LayoutDashboard className="h-4 w-4 text-[#1B4332]" />
                )}
                {user.role === "ADMIN" ? "Panel Admin" : "Dashboard Pesanan Saya"}
              </Link>
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between px-3">
                <div className="text-xs text-slate-600">
                  Masuk sebagai <strong className="text-slate-900">{user.name}</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl border border-slate-200 py-2.5 text-center text-sm font-semibold text-slate-700"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl bg-[#D97706] py-2.5 text-center text-sm font-semibold text-white"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
