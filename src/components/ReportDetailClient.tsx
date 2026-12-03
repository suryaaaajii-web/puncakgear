"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  MapPin,
  MessageSquare,
  Send,
  ShieldCheck,
  ThumbsUp,
  UserCheck,
} from "lucide-react";
import type { CommentDTO, ReportDetailDTO } from "@/lib/report-queries";
import { formatDateTimeId } from "@/lib/constants";
import { CategoryBadge, StatusBadge, UrgencyBadge } from "./StatusBadge";
import { useAuth } from "./AuthProvider";
import { useToast } from "./ToastProvider";

export function ReportDetailClient({
  initialReport,
}: {
  initialReport: ReportDetailDTO;
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();

  const [upvoted, setUpvoted] = useState(initialReport.hasUpvoted);
  const [upvoteCount, setUpvoteCount] = useState(initialReport.upvoteCount);
  const [loadingUpvote, setLoadingUpvote] = useState(false);

  const [comments, setComments] = useState<CommentDTO[]>(initialReport.comments);
  const [commentText, setCommentText] = useState("");
  const [sendingComment, setSendingComment] = useState(false);

  const copyTicket = async () => {
    try {
      await navigator.clipboard.writeText(initialReport.ticketCode);
      showToast("Kode tiket disalin.", "success");
    } catch {
      showToast("Gagal menyalin kode tiket.", "error");
    }
  };

  const handleUpvote = async () => {
    if (!user) {
      showToast("Silakan masuk untuk mendukung laporan ini.", "info");
      router.push(`/masuk?redirect=/laporan/${initialReport.id}`);
      return;
    }

    setLoadingUpvote(true);
    try {
      const res = await fetch(`/api/reports/${initialReport.id}/upvote`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal memperbarui dukungan", "error");
        return;
      }
      setUpvoted(data.upvoted);
      setUpvoteCount(data.upvoteCount);
      showToast(
        data.upvoted ? "Dukungan ditambahkan." : "Dukungan dibatalkan.",
        "success"
      );
    } catch {
      showToast("Gagal menghubungi server.", "error");
    } finally {
      setLoadingUpvote(false);
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      router.push(`/masuk?redirect=/laporan/${initialReport.id}`);
      return;
    }
    if (!commentText.trim()) return;

    setSendingComment(true);
    try {
      const res = await fetch(`/api/reports/${initialReport.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: commentText.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Gagal mengirim komentar", "error");
        return;
      }
      setComments((prev) => [data.comment, ...prev]);
      setCommentText("");
      showToast("Komentar Anda telah dipublikasikan.", "success");
    } catch {
      showToast("Terjadi gangguan jaringan.", "error");
    } finally {
      setSendingComment(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb / Back */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0F4C5C]"
        >
          <ArrowLeft className="h-4 w-4" />
          Kembali ke Feed Laporan
        </Link>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-mono text-xs font-bold text-[#0F4C5C]">
            {initialReport.ticketCode}
          </span>
          <button
            type="button"
            onClick={copyTicket}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <Copy className="h-3.5 w-3.5" />
            Salin
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Main Column */}
        <div className="lg:col-span-7 space-y-6">
          {/* Header & Evidence Photo */}
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/10] w-full bg-slate-100">
              <img
                src={initialReport.photoUrl}
                alt={initialReport.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <StatusBadge status={initialReport.status} size="md" />
              </div>
            </div>

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <CategoryBadge category={initialReport.category} />
                <UrgencyBadge urgency={initialReport.urgency} />
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 leading-snug">
                {initialReport.title}
              </h1>

              <div className="mt-4 grid grid-cols-1 gap-2.5 rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 text-xs sm:text-sm text-slate-700 sm:grid-cols-2">
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-[#EA580C]" />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      Lokasi
                    </p>
                    <p className="font-semibold text-slate-800">
                      {initialReport.location}
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2">
                  <UserCheck className="h-4 w-4 mt-0.5 shrink-0 text-[#0F4C5C]" />
                  <div>
                    <p className="text-[11px] font-bold uppercase text-slate-400">
                      Pelapor & Waktu
                    </p>
                    <p className="font-semibold text-slate-800">
                      {initialReport.reporterName}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
                      <Calendar className="h-3 w-3" />
                      {formatDateTimeId(initialReport.createdAt)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  Deskripsi Pengaduan
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm sm:text-base text-slate-700 leading-relaxed">
                  {initialReport.description}
                </p>
              </div>

              {/* Upvote Bar */}
              <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Semakin banyak dukungan warga, semakin tinggi prioritas penanganan lapangan.
                </p>
                <button
                  type="button"
                  onClick={handleUpvote}
                  disabled={loadingUpvote}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-bold transition-all cursor-pointer disabled:opacity-60 ${
                    upvoted
                      ? "border-[#0F4C5C] bg-[#0F4C5C] text-white shadow-sm"
                      : "border-slate-300 bg-white text-slate-800 hover:border-[#0F4C5C] hover:text-[#0F4C5C]"
                  }`}
                >
                  <ThumbsUp className="h-4 w-4" />
                  <span>{upvoted ? "Didukung" : "Dukung Laporan"}</span>
                  <span className="rounded-full bg-black/10 px-2 py-0.5 text-xs">
                    {upvoteCount}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Foto Hasil Perbaikan (if SELESAI or resolvedPhotoUrl exists) */}
          {initialReport.resolvedPhotoUrl && (
            <div className="overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-sm">
              <div className="flex items-center justify-between bg-emerald-50 px-5 py-3.5 border-b border-emerald-200">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                  <h2 className="text-sm font-bold text-emerald-900">
                    Dokumentasi Hasil Perbaikan
                  </h2>
                </div>
                <StatusBadge status={initialReport.status} />
              </div>
              <div className="aspect-[16/10] w-full bg-slate-100">
                <img
                  src={initialReport.resolvedPhotoUrl}
                  alt={`Hasil perbaikan ${initialReport.title}`}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          )}

          {/* Public Comments */}
          <section
            id="komentar"
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="flex items-center gap-2 text-base font-extrabold text-slate-900">
                <MessageSquare className="h-5 w-5 text-[#0F4C5C]" />
                Diskusi & Komentar Publik ({comments.length})
              </h2>
            </div>

            {user ? (
              <form onSubmit={handleCommentSubmit} className="mb-6 space-y-2.5">
                <textarea
                  rows={3}
                  required
                  minLength={2}
                  maxLength={1000}
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Tulis informasi tambahan, kondisi terkini di lokasi, atau tanggapan Anda..."
                  className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F4C5C] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#0F4C5C]/15"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={sendingComment || !commentText.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#0F4C5C] px-4 py-2 text-xs sm:text-sm font-bold text-white hover:bg-[#0A3642] disabled:opacity-60 cursor-pointer"
                  >
                    {sendingComment ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Send className="h-4 w-4" />
                    )}
                    Kirim Komentar
                  </button>
                </div>
              </form>
            ) : (
              <div className="mb-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <p className="text-xs sm:text-sm text-slate-600">
                  Ingin menambahkan keterangan atau berdiskusi mengenai laporan ini?
                </p>
                <Link
                  href={`/masuk?redirect=/laporan/${initialReport.id}`}
                  className="inline-flex items-center justify-center rounded-lg bg-[#0F4C5C] px-4 py-2 text-xs font-bold text-white hover:bg-[#0A3642]"
                >
                  Masuk untuk Berkomentar
                </Link>
              </div>
            )}

            {comments.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                Belum ada komentar dari warga maupun petugas.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`rounded-xl border p-4 ${
                      comment.authorRole === "ADMIN"
                        ? "border-[#0F4C5C]/25 bg-[#0F4C5C]/5"
                        : "border-slate-200 bg-[#F8FAFC]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {comment.authorName}
                        </span>
                        {comment.authorRole === "ADMIN" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#0F4C5C] px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                            <ShieldCheck className="h-3 w-3" />
                            Petugas
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        {formatDateTimeId(comment.createdAt)}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                      {comment.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Tracking Timeline */}
        <aside className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0F4C5C]/10 text-[#0F4C5C]">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">
                  Riwayat Pelacakan Status
                </h2>
                <p className="text-xs text-slate-500">
                  Catatan resmi setiap tahap penanganan laporan
                </p>
              </div>
            </div>

            <div className="mt-5 relative pl-6 space-y-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
              {initialReport.statusLogs.map((log, idx) => {
                const isLatest = idx === initialReport.statusLogs.length - 1;
                return (
                  <div key={log.id} className="relative">
                    <span
                      className={`absolute -left-6 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 bg-white ${
                        isLatest
                          ? "border-[#EA580C] ring-4 ring-orange-100"
                          : "border-[#0F4C5C]"
                      }`}
                    >
                      <span
                        className={`h-2 w-2 rounded-full ${
                          isLatest ? "bg-[#EA580C]" : "bg-[#0F4C5C]"
                        }`}
                      />
                    </span>

                    <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <StatusBadge status={log.status} />
                        <span className="text-[11px] font-medium text-slate-500">
                          {formatDateTimeId(log.createdAt)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-slate-800 leading-relaxed">
                        {log.note}
                      </p>
                      <p className="mt-2 text-[11px] font-semibold text-slate-500">
                        Diperbarui oleh: {log.updatedBy}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
