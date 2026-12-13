"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CalendarDays,
  CheckSquare,
  Contact,
  FolderOpen,
  GraduationCap,
  LayoutDashboard,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "./ThemeProvider";

const PRIMARY_NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/jadwal", label: "Jadwal Kuliah", icon: CalendarDays },
  { href: "/tugas", label: "Tugas & Ujian", icon: CheckSquare },
];

const RESOURCE_NAV = [
  { href: "/kelompok", label: "Pembagian kelompok", icon: Users },
  { href: "/materi", label: "Bank materi & link", icon: FolderOpen },
  { href: "/kontak", label: "Kontak dosen", icon: Contact },
];

const MOBILE_NAV = [
  { href: "/", label: "Overview", icon: LayoutDashboard },
  { href: "/jadwal", label: "Jadwal", icon: CalendarDays },
  { href: "/tugas", label: "Tugas", icon: CheckSquare },
  { href: "/kelompok", label: "Kelompok", icon: Users },
  { href: "/materi", label: "Materi", icon: FolderOpen },
  { href: "/kontak", label: "Kontak", icon: Contact },
];

const PAGE_TITLES: Record<string, { title: string; subtitle: string }> = {
  "/": {
    title: "Beranda kelas",
    subtitle: "Ringkasan jadwal, tugas, dan pengumuman terbaru.",
  },
  "/jadwal": {
    title: "Jadwal & mata kuliah",
    subtitle: "Jadwal mingguan, ruang kelas, dosen, dan PJ mata kuliah.",
  },
  "/tugas": {
    title: "Tugas, praktikum & ujian",
    subtitle: "Pantau tenggat dan tandai tugas yang sudah selesai.",
  },
  "/kelompok": {
    title: "Pembagian kelompok",
    subtitle: "Anggota kelompok dan topik proyek per mata kuliah.",
  },
  "/materi": {
    title: "Bank materi & tautan",
    subtitle: "Folder Drive materi, LMS, dan tautan penting kelas.",
  },
  "/kontak": {
    title: "Kontak dosen",
    subtitle: "Email dan nomor dosen untuk tiap mata kuliah.",
  },
};

export function AppShell({
  children,
  semesterName,
  isDemo,
  error,
}: {
  children: React.ReactNode;
  semesterName?: string;
  isDemo?: boolean;
  error?: string | null;
}) {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();

  const pageMeta = PAGE_TITLES[pathname] ?? PAGE_TITLES["/"];
  const formattedToday = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  const renderNavLink = (item: (typeof PRIMARY_NAV)[number]) => {
    const Icon = item.icon;
    const active =
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);

    return (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={cn(
          "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all",
          active
            ? "bg-brand-soft font-semibold text-brand-ink"
            : "text-ink-muted hover:bg-muted-bg hover:text-ink"
        )}
      >
        <Icon
          className={cn(
            "h-4 w-4 shrink-0 transition-colors",
            active
              ? "text-brand-ink"
              : "text-ink-muted group-hover:text-ink"
          )}
        />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  };

  return (
    <div className="min-h-screen bg-canvas text-ink pb-20 md:pb-0 md:flex">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-68 md:flex-col md:fixed md:inset-y-0 border-r border-line bg-surface">
        {/* Brand Logo */}
        <div className="flex items-center gap-3 px-5 h-16 border-b border-line">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand text-white">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-sm font-semibold tracking-tight truncate">
                Portal Kelas
              </p>
              <span className="rounded-md bg-brand-soft px-1.5 py-0.5 text-[11px] font-bold text-brand-ink">
                KULIAH
              </span>
            </div>
            <p className="text-[11px] text-ink-muted truncate">
              Academic Workspace
            </p>
          </div>
        </div>

        {/* Navigation Groups */}
        <div className="flex-1 overflow-y-auto px-3 py-5 space-y-6">
          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold text-ink-muted">
              Akademik
            </p>
            <nav className="space-y-1">{PRIMARY_NAV.map(renderNavLink)}</nav>
          </div>

          <div>
            <p className="px-3 mb-2 text-[11px] font-semibold text-ink-muted">
              Kolaborasi & arsip
            </p>
            <nav className="space-y-1">{RESOURCE_NAV.map(renderNavLink)}</nav>
          </div>
        </div>

        {/* Sidebar Footer Card */}
        <div className="p-3 border-t border-line space-y-2.5">
          <div className="rounded-xl border border-line bg-muted-bg/60 p-3">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-ink">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Semester Aktif</span>
            </div>
            <p className="mt-1 text-xs font-semibold text-ink truncate">
              {semesterName ?? "Belum diatur"}
            </p>
          </div>

          <Link
            href="/admin"
            className="flex items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5 text-xs font-semibold text-ink hover:border-brand/40 hover:bg-brand-soft/40 transition-colors"
          >
            <span className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 text-brand-ink" />
              Panel Pengurus
            </span>
            <span className="text-[11px] text-ink-muted">Komting/PJ</span>
          </Link>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 md:pl-68 flex flex-col min-w-0">
        {/* Desktop Top App Bar */}
        <header className="hidden md:flex sticky top-0 z-30 h-16 items-center justify-between border-b border-line bg-surface px-8">
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight">
              {pageMeta.title}
            </h1>
            <p className="text-xs text-ink-muted truncate">
              {pageMeta.subtitle}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="hidden lg:inline-flex items-center rounded-lg border border-line bg-muted-bg/60 px-3 py-1.5 text-xs font-medium text-ink-muted">
              {formattedToday}
            </span>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema"
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-line bg-surface text-ink-muted hover:text-ink hover:bg-muted-bg transition-colors cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
          </div>
        </header>

        {/* Mobile Header */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface px-4 py-3 md:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white shrink-0">
              <GraduationCap className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="font-bold text-sm leading-tight truncate">
                {pageMeta.title}
              </p>
              <p className="text-[11px] text-ink-muted truncate">
                {semesterName ?? "Semester Aktif"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Ganti tema"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-muted hover:bg-muted-bg hover:text-ink cursor-pointer"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </button>
            <Link
              href="/admin"
              aria-label="Panel Pengurus"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-ink-muted hover:bg-muted-bg hover:text-ink"
            >
              <ShieldCheck className="h-4 w-4" />
            </Link>
          </div>
        </header>

        {/* Demo Banner */}
        {isDemo && (
          <div className="border-b border-amber-500/20 bg-amber-500/10 px-4 py-2 text-xs text-amber-800 dark:text-amber-200 md:px-8">
            <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-2">
              <span>
                <strong>Mode Preview:</strong> Menampilkan data contoh. Hubungkan{" "}
                <code className="font-mono bg-amber-500/15 px-1 py-0.5 rounded">
                  .env.local
                </code>{" "}
                Supabase untuk data live kelasmu.
              </span>
              <Link
                href="/admin"
                className="shrink-0 py-0.5 font-semibold underline underline-offset-2"
              >
                Panduan setup
              </Link>
            </div>
          </div>
        )}

        {/* Gagal ambil data: tampilkan penyebab, jangan diamkan sebagai data kosong */}
        {error && (
          <div
            role="alert"
            className="border-b border-rose-500/20 bg-rose-500/10 px-4 py-2 text-xs text-rose-700 dark:text-rose-300 md:px-8"
          >
            <div className="mx-auto max-w-6xl">
              <strong>Data kelas gagal dimuat.</strong> {error}
            </div>
          </div>
        )}

        {/* Content Container */}
        <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-7">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t border-line bg-surface md:hidden">
        <div className="grid grid-cols-6">
          {MOBILE_NAV.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center justify-center gap-0.5 min-h-14 py-2 text-[11px] font-medium transition-colors",
                  active ? "text-brand-ink" : "text-ink-muted"
                )}
              >
                <Icon
                  className={cn("h-5 w-5 mb-0.5", active && "stroke-[2.25]")}
                />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
