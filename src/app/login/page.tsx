"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  KeyRound,
  Loader2,
  LogIn,
  Mountain,
  ShieldCheck,
  User,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { useToast } from "@/components/ToastProvider";

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectParam = searchParams.get("redirect");
  const { setUser } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const performLogin = async (loginEmail: string, loginPassword: string) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail, password: loginPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal masuk ke akun", "error");
        return;
      }

      setUser(data.user);
      showToast(`Selamat datang kembali, ${data.user.name}!`, "success");

      if (redirectParam) {
        router.push(redirectParam);
      } else if (data.user.role === "ADMIN") {
        router.push("/admin");
      } else {
        router.push("/dashboard");
      }
      router.refresh();
    } catch {
      showToast("Terjadi kesalahan jaringan saat mencoba masuk.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await performLogin(email, password);
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    showToast("Kredensial akun demo diisikan. Klik Masuk untuk melanjutkan.", "info");
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-3xl border border-slate-200/90 bg-white p-7 sm:p-8 shadow-lg">
        <div className="text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1B4332] text-white shadow-sm">
            <Mountain className="h-6 w-6 text-[#FDE68A]" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-[#1E293B]">
            Masuk ke PuncakGear
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola pesanan sewa alat atau pantau inventaris basecamp
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-bold uppercase tracking-wider text-slate-600"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-[#1B4332] focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D97706] px-5 py-3 text-sm font-bold text-white shadow-md hover:bg-[#B45309] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LogIn className="h-4 w-4" />
            )}
            Masuk Sekarang
          </button>
        </form>

        {/* Demo Accounts Box */}
        <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#1B4332]">
            <KeyRound className="h-4 w-4 text-[#D97706]" />
            Akun Demo untuk Pengujian
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-2.5 border border-emerald-100">
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-bold text-slate-800">
                  <User className="h-3.5 w-3.5 text-[#1B4332]" />
                  Penyewa (USER)
                </p>
                <p className="truncate text-slate-600">
                  pendaki@puncakgear.id ·{" "}
                  <code className="font-mono font-semibold text-slate-900">
                    user123
                  </code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => fillDemo("pendaki@puncakgear.id", "user123")}
                className="shrink-0 rounded-lg bg-[#1B4332] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#2D6A4F] cursor-pointer"
              >
                Isi
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 rounded-xl bg-white p-2.5 border border-emerald-100">
              <div className="min-w-0">
                <p className="flex items-center gap-1 font-bold text-slate-800">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#D97706]" />
                  Pemilik / Admin (ADMIN)
                </p>
                <p className="truncate text-slate-600">
                  admin@puncakgear.id ·{" "}
                  <code className="font-mono font-semibold text-slate-900">
                    admin123
                  </code>
                </p>
              </div>
              <button
                type="button"
                onClick={() => fillDemo("admin@puncakgear.id", "admin123")}
                className="shrink-0 rounded-lg bg-[#D97706] px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-[#B45309] cursor-pointer"
              >
                Isi
              </button>
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Belum punya akun?{" "}
          <Link
            href={
              redirectParam
                ? `/register?redirect=${encodeURIComponent(redirectParam)}`
                : "/register"
            }
            className="font-bold text-[#1B4332] hover:text-[#D97706]"
          >
            Daftar di sini
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[60vh] items-center justify-center">
          <Loader2 className="h-7 w-7 animate-spin text-[#1B4332]" />
        </div>
      }
    >
      <LoginFormContent />
    </Suspense>
  );
}
