"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FilePlus2,
  FolderKanban,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  UserCircle2,
  X,
} from "lucide-react";
import { Logo } from "./Logo";
import { useAuth } from "./AuthProvider";

export function Navbar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Beranda", icon: null },
    {
      href: "/lacak",
      label: "Lacak Tiket",
      icon: <Search className="h-4 w-4" />,
    },
    ...(user
      ? [
          {
            href: "/laporan-saya",
            label: "Laporan Saya",
            icon: <FolderKanban className="h-4 w-4" />,
          },
        ]
      : []),
    ...(user?.role === "ADMIN"
      ? [
          {
            href: "/admin",
            label: "Dashboard Admin",
            icon: <ShieldCheck className="h-4 w-4" />,
          },
        ]
      : []),
  ];

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/85">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center focus:outline-none"
          aria-label="Beranda ReporTrack"
        >
          <Logo size="md" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${
                isActive(item.href)
                  ? "bg-[#0F4C5C]/10 text-[#0F4C5C]"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              {item.icon}
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Desktop Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          <Link
            href="/lapor"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-[#C2410C] transition-colors"
          >
            <FilePlus2 className="h-4 w-4" />
            Buat Laporan
          </Link>

          {user ? (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 ml-1">
              <div className="flex items-center gap-2 rounded-lg bg-slate-50 border border-slate-200 px-2.5 py-1.5">
                <UserCircle2 className="h-4 w-4 text-[#0F4C5C]" />
                <div className="leading-tight">
                  <p className="text-xs font-semibold text-slate-800 max-w-[130px] truncate">
                    {user.name}
                  </p>
                  <p className="text-[10px] font-medium text-slate-500 uppercase">
                    {user.role === "ADMIN" ? "Petugas / Admin" : "Warga"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                title="Keluar"
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-600 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 transition-colors"
              >
                <LogOut className="h-3.5 w-3.5" />
                Keluar
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 ml-1">
              <Link
                href="/masuk"
                className="rounded-lg px-3 py-2 text-sm font-semibold text-[#0F4C5C] hover:bg-slate-100 transition-colors"
              >
                Masuk
              </Link>
              <Link
                href="/daftar"
                className="rounded-lg border border-[#0F4C5C] px-3 py-1.5 text-sm font-semibold text-[#0F4C5C] hover:bg-[#0F4C5C] hover:text-white transition-colors"
              >
                Daftar
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Toggle */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/lapor"
            className="inline-flex items-center gap-1 rounded-lg bg-[#EA580C] px-3 py-1.5 text-xs font-semibold text-white"
          >
            <FilePlus2 className="h-3.5 w-3.5" />
            Lapor
          </Link>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Buka menu navigasi"
            className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-100"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-2">
          <div className="space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold ${
                  isActive(item.href)
                    ? "bg-[#0F4C5C]/10 text-[#0F4C5C]"
                    : "text-slate-700 hover:bg-slate-100"
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-3">
            {user ? (
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {user.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {user.email} · {user.role === "ADMIN" ? "Admin" : "Warga"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Keluar
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <Link
                  href="/masuk"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg border border-slate-300 py-2 text-center text-sm font-semibold text-slate-700"
                >
                  Masuk
                </Link>
                <Link
                  href="/daftar"
                  onClick={() => setMobileOpen(false)}
                  className="rounded-lg bg-[#0F4C5C] py-2 text-center text-sm font-semibold text-white"
                >
                  Daftar Akun
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
