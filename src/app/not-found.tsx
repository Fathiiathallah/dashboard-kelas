import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 text-ink">
      <div className="w-full max-w-md space-y-4 rounded-2xl border border-line bg-surface p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-soft text-brand-ink">
          <Compass className="h-6 w-6" />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-semibold tracking-wider text-brand-ink">
            Halaman tidak ditemukan
          </p>
          <h1 className="text-xl font-bold">Tautan ini tidak ada di portal kelas</h1>
          <p className="text-sm text-ink-muted">
            Mungkin alamatnya salah ketik, atau halamannya sudah dipindahkan ke menu
            lain.
          </p>
        </div>
        <Link
          href="/"
          className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-4 text-sm font-semibold text-white hover:bg-brand-hover"
        >
          Kembali ke Overview
        </Link>
      </div>
    </div>
  );
}
