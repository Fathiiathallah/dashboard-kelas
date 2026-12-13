"use client";

import { AlertTriangle } from "lucide-react";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-600 dark:text-rose-400">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-rose-600 dark:text-rose-400">
            Terjadi kesalahan
          </p>
          <h1 className="text-xl font-bold">Halaman gagal dimuat</h1>
          <p className="text-sm text-ink-muted">
            Data kelas tidak bisa diambil saat ini. Coba muat ulang; kalau tetap
            gagal, cek koneksi Supabase kelas.
          </p>
        </div>
        {error.digest && (
          <p className="font-mono text-[11px] text-ink-muted">Ref: {error.digest}</p>
        )}
        <button
          type="button"
          onClick={reset}
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover cursor-pointer"
        >
          Coba lagi
        </button>
      </div>
    </div>
  );
}
