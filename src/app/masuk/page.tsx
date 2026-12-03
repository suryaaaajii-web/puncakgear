"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { KeyRound, Loader2, LogIn, Mail, ShieldCheck, User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { Logo } from "@/components/Logo";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submitLogin = async (targetEmail: string, targetPassword: string) => {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });
      const data = await res.json();

      if (!res.ok) {
        showToast(data.error || "Email atau password salah", "error");
        return;
      }

      setUser(data.user);
      showToast(`Selamat datang kembali, ${data.user.name}!`, "success");
      const safeRedirect =
        redirectPath.startsWith("/") && !redirectPath.startsWith("//")
          ? redirectPath
          : "/";
      router.push(safeRedirect);
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan jaringan saat masuk.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitLogin(email, password);
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    showToast(`Data akun demo ${demoEmail} diisi. Klik Masuk untuk melanjutkan.`, "info");
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <Logo size="md" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900">
            Masuk ke Akun Anda
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Buat laporan baru, dukung aspirasi warga, atau kelola tindak lanjut petugas.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5"
            >
              Alamat Email
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold uppercase tracking-wide text-slate-600 mb-1.5"
            >
              Kata Sandi
            </label>
            <div className="relative">
              <KeyRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="login-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Masukkan kata sandi"
                className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#EA580C] py-3 text-sm font-bold text-white shadow-sm hover:bg-[#C2410C] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {loading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Masuk Sekarang
          </button>
        </form>

        {/* Demo Quick-Fill */}
        <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
            Akun Demo Pengujian (Klik Isi Cepat)
          </p>
          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={() => fillDemo("admin@reportrack.id", "admin123")}
              className="flex items-center justify-between rounded-lg border border-[#0F4C5C]/25 bg-white px-3 py-2 text-left hover:border-[#0F4C5C] hover:bg-[#0F4C5C]/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-[#0F4C5C]" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Admin / Petugas Dinas
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    admin@reportrack.id · admin123
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#0F4C5C]">Isi</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemo("budi@reportrack.id", "warga123")}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left hover:border-[#EA580C] hover:bg-orange-50/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#EA580C]" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Akun Warga (Budi)
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    budi@reportrack.id · warga123
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#EA580C]">Isi</span>
            </button>

            <button
              type="button"
              onClick={() => fillDemo("siti@reportrack.id", "warga123")}
              className="flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left hover:border-[#EA580C] hover:bg-orange-50/40 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-[#EA580C]" />
                <div>
                  <p className="text-xs font-bold text-slate-800">
                    Akun Warga (Siti)
                  </p>
                  <p className="font-mono text-[11px] text-slate-500">
                    siti@reportrack.id · warga123
                  </p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-[#EA580C]">Isi</span>
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun warga?{" "}
          <Link
            href="/daftar"
            className="font-bold text-[#0F4C5C] hover:text-[#EA580C] hover:underline"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function MasukPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 text-center text-sm text-slate-500">
          Memuat halaman masuk...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
