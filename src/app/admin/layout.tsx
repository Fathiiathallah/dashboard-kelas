import Link from "next/link";
import { Database, KeyRound, Terminal } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import { getAdminContext } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const ctx = await getAdminContext();

  if (!ctx.configured) {
    return (
      <div className="min-h-screen bg-canvas text-ink flex items-center justify-center p-4">
        <div className="w-full max-w-xl rounded-2xl border border-line bg-surface p-6 md:p-8 space-y-5 shadow-sm">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-brand-ink">
              Setup Supabase Diperlukan
            </p>
            <h1 className="text-xl font-bold mt-1">
              Panel Pengurus Belum Terhubung ke Database
            </h1>
            <p className="text-sm text-ink-muted mt-1">
              Halaman mahasiswa saat ini berjalan dalam mode preview. Untuk mengaktifkan login dan CRUD data asli, ikuti 3 langkah berikut:
            </p>
          </div>

          <ol className="space-y-3 text-sm">
            <li className="flex gap-3 rounded-xl border border-line p-3.5">
              <Database className="h-5 w-5 text-brand-ink shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">1. Jalankan Skema SQL</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Buat project di Supabase lalu jalankan isi file{" "}
                  <code className="font-mono bg-muted-bg px-1 py-0.5 rounded">
                    supabase/schema.sql
                  </code>{" "}
                  di SQL Editor.
                </p>
              </div>
            </li>
            <li className="flex gap-3 rounded-xl border border-line p-3.5">
              <KeyRound className="h-5 w-5 text-brand-ink shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">2. Isi Environment Variables</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Salin{" "}
                  <code className="font-mono bg-muted-bg px-1 py-0.5 rounded">
                    .env.example
                  </code>{" "}
                  menjadi{" "}
                  <code className="font-mono bg-muted-bg px-1 py-0.5 rounded">
                    .env.local
                  </code>{" "}
                  lalu masukkan URL & Anon Key Supabase.
                </p>
              </div>
            </li>
            <li className="flex gap-3 rounded-xl border border-line p-3.5">
              <Terminal className="h-5 w-5 text-brand-ink shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">3. Daftarkan Akun Komting Pertama</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Buat user di Supabase Authentication → Users, lalu masukkan UUID user tersebut ke tabel{" "}
                  <code className="font-mono bg-muted-bg px-1 py-0.5 rounded">
                    public.profiles
                  </code>{" "}
                  dengan role{" "}
                  <code className="font-mono bg-muted-bg px-1 py-0.5 rounded">
                    komting
                  </code>
                  .
                </p>
              </div>
            </li>
          </ol>

          <div className="pt-2">
            <Link
              href="/"
              className="inline-flex items-center justify-center rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-hover"
            >
              Kembali ke Dashboard Preview
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Halaman /admin/login tidak dibungkus AdminShell sidebar
  if (!ctx.user) {
    return <>{children}</>;
  }

  return (
    <AdminShell profile={ctx.profile} email={ctx.user.email}>
      {!ctx.profile ? (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-6 space-y-2">
          <h2 className="font-bold text-base">
            Akun belum terdaftar di tabel profiles
          </h2>
          <p className="text-sm text-ink-muted">
            User ID kamu (<code className="font-mono">{ctx.user.id}</code>) sudah login, tapi belum punya data role di tabel{" "}
            <code className="font-mono">public.profiles</code>. Minta Komting atau tambahkan via Supabase SQL Editor.
          </p>
        </div>
      ) : (
        children
      )}
    </AdminShell>
  );
}
