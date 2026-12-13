"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowLeft,
  BookOpen,
  CalendarClock,
  CheckSquare,
  Link2,
  LogOut,
  Megaphone,
  ShieldCheck,
  Users,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";
import type { Profile } from "@/types/database";

const ADMIN_LINKS = [
  { href: "/admin", label: "Status Kelas", icon: CalendarClock, komtingOnly: false },
  { href: "/admin/tugas", label: "Tugas & Ujian", icon: CheckSquare, komtingOnly: false },
  { href: "/admin/pengumuman", label: "Pengumuman", icon: Megaphone, komtingOnly: false },
  { href: "/admin/kelompok", label: "Kelompok", icon: Users, komtingOnly: false },
  { href: "/admin/matkul", label: "Matkul & Semester", icon: BookOpen, komtingOnly: true },
  { href: "/admin/link", label: "Link Penting", icon: Link2, komtingOnly: true },
];

export function AdminShell({
  children,
  profile,
  email,
}: {
  children: React.ReactNode;
  profile: Profile | null;
  email?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const isKomting = profile?.role === "komting";

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-canvas text-ink md:flex">
      <aside className="border-b border-line bg-surface md:w-64 md:border-b-0 md:border-r md:flex md:flex-col md:fixed md:inset-y-0">
        <div className="flex items-center justify-between px-4 py-4 border-b border-line">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white shrink-0">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm truncate">Panel Pengurus</p>
              <p className="text-[11px] text-ink-muted truncate">
                {profile?.name ?? email ?? "Admin"} •{" "}
                {isKomting ? "Komting" : "PJ Matkul"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Keluar"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-ink-muted hover:bg-muted-bg hover:text-ink md:hidden cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 py-2 md:flex-col md:flex-1 md:py-4">
          {ADMIN_LINKS.filter((l) => !l.komtingOnly || isKomting).map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-brand-soft text-brand-ink"
                    : "text-ink-muted hover:bg-muted-bg hover:text-ink"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden md:block p-3 border-t border-line space-y-1.5">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink-muted hover:bg-muted-bg hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Portal</span>
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 md:pl-64">
        <div className="mx-auto max-w-4xl px-4 py-6 md:px-8 md:py-8">
          <div className="mb-4 md:hidden">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-ink"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Kembali ke Portal Mahasiswa
            </Link>
          </div>
          {children}
        </div>
      </main>
    </div>
  );
}
