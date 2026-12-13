"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Columns3,
  ExternalLink,
  FolderOpen,
  List,
  Mail,
  MapPin,
  User,
  Video,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import {
  DAY_NAMES,
  SCHEDULE_STATUS_META,
  cn,
  formatTimeShort,
  getEffectiveScheduleStatus,
  getTodayDayOfWeek,
} from "@/lib/utils";
import type { Course, ScheduleWithCourse, Semester } from "@/types/database";

const DAYS = [1, 2, 3, 4, 5, 6];

export function ScheduleView({
  semesters,
  activeSemesterId,
  schedules,
  courses,
}: {
  semesters: Semester[];
  activeSemesterId?: string;
  schedules: ScheduleWithCourse[];
  courses: Course[];
}) {
  const router = useRouter();
  const todayDay = getTodayDayOfWeek();
  const [selectedDay, setSelectedDay] = useState<number>(
    todayDay <= 6 ? todayDay : 1
  );
  const [viewMode, setViewMode] = useState<"weekly" | "daily">("weekly");
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  // Escape menutup dialog, dan latar tidak bisa di-scroll selama dialog terbuka.
  useEffect(() => {
    if (!selectedCourse) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelectedCourse(null);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [selectedCourse]);

  const schedulesByDay = (day: number) =>
    schedules
      .filter((s) => s.day_of_week === day)
      .sort((a, b) => a.start_time.localeCompare(b.start_time));

  const daySchedules = schedulesByDay(selectedDay);
  const totalCredits = courses.reduce((sum, c) => sum + (c.credits || 0), 0);

  return (
    <div className="space-y-6">
      {/* Control Bar */}
      <div className="flex flex-col gap-3 rounded-xl border border-line bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-muted">
          <span className="font-medium text-ink">{courses.length} mata kuliah</span>
          {" · "}
          {totalCredits} SKS
          {" · "}
          {schedules.length} sesi per minggu
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {/* View Toggle (Desktop) */}
          <div className="hidden lg:inline-flex rounded-lg border border-line bg-muted-bg p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("weekly")}
              aria-pressed={viewMode === "weekly"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "weekly"
                  ? "bg-surface text-ink"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <Columns3 className="h-3.5 w-3.5" aria-hidden="true" />
              Mingguan
            </button>
            <button
              type="button"
              onClick={() => setViewMode("daily")}
              aria-pressed={viewMode === "daily"}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors",
                viewMode === "daily"
                  ? "bg-surface text-ink"
                  : "text-ink-muted hover:text-ink"
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              Per hari
            </button>
          </div>

          {semesters.length > 0 && (
            <select
              value={activeSemesterId ?? ""}
              onChange={(e) =>
                router.push(`/jadwal?semester=${e.target.value}`)
              }
              aria-label="Pilih semester"
              className="min-h-9 rounded-lg border border-line bg-canvas px-3 py-1.5 text-xs font-medium"
            >
              {semesters.map((sem) => (
                <option key={sem.id} value={sem.id}>
                  {sem.name} {sem.is_active ? "(Aktif)" : ""}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Desktop Weekly Board */}
      {viewMode === "weekly" && (
        <div className="hidden lg:grid lg:grid-cols-6 gap-3">
          {DAYS.map((day) => {
            const items = schedulesByDay(day);
            const isToday = day === todayDay;

            return (
              <div
                key={day}
                className={cn(
                  "rounded-xl border bg-surface flex flex-col min-h-64 overflow-hidden",
                  isToday ? "border-brand/50" : "border-line"
                )}
              >
                <div
                  className={cn(
                    "px-3.5 py-2.5 flex items-center justify-between",
                    isToday ? "bg-brand-soft" : "bg-muted-bg/50"
                  )}
                >
                  <span
                    className={cn(
                      "text-xs font-semibold",
                      isToday ? "text-brand-ink" : "text-ink"
                    )}
                  >
                    {DAY_NAMES[day]}
                  </span>
                  {isToday && (
                    <span className="rounded-md bg-brand px-1.5 py-0.5 text-[11px] font-medium text-white">
                      Hari ini
                    </span>
                  )}
                </div>

                <div className="p-2.5 space-y-2.5 flex-1">
                  {items.length === 0 ? (
                    <p className="text-xs text-ink-muted text-center py-8">
                      Kosong
                    </p>
                  ) : (
                    items.map((item) => {
                      const effective = getEffectiveScheduleStatus(item);
                      const statusMeta = SCHEDULE_STATUS_META[effective.status];

                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setSelectedCourse(item.course)}
                          className="w-full text-left rounded-xl border border-line bg-canvas/70 p-2.5 hover:border-brand/50 transition-colors space-y-1.5 cursor-pointer"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[11px] font-bold text-brand-ink tabular-nums">
                              {formatTimeShort(item.start_time)}–
                              {formatTimeShort(item.end_time)}
                            </span>
                          </div>
                          <p className="text-xs font-bold leading-snug line-clamp-2">
                            {item.course.name}
                          </p>
                          {item.room && (
                            <p className="text-[11px] text-ink-muted truncate">
                              {item.room}
                            </p>
                          )}
                          {effective.status !== "normal" && (
                            <Badge className={cn(statusMeta.badgeClass, "text-[11px] px-1.5 py-0")}>
                              {statusMeta.label}
                            </Badge>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Mobile View & Desktop Daily Mode */}
      <div className={cn("space-y-4", viewMode === "weekly" && "lg:hidden")}>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {DAYS.map((day) => {
            const count = schedulesByDay(day).length;
            const isSelected = selectedDay === day;
            const isToday = todayDay === day;

            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(day)}
                aria-pressed={isSelected}
                className={cn(
                  "shrink-0 rounded-lg border px-3 min-h-10 text-xs font-medium transition-colors",
                  isSelected
                    ? "border-brand bg-brand text-white"
                    : "border-line bg-surface text-ink-muted hover:text-ink"
                )}
              >
                <span>{DAY_NAMES[day]}</span>
                <span
                  className={cn(
                    "ml-1.5 tabular-nums",
                    isSelected ? "text-white/80" : "text-ink-muted"
                  )}
                >
                  {count}
                </span>
                {isToday && (
                  <span className="ml-1.5 text-[11px] text-ink-muted">
                    hari ini
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {daySchedules.length === 0 ? (
          <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="text-sm font-medium">
              Tidak ada jadwal kuliah di hari {DAY_NAMES[selectedDay]}.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {daySchedules.map((item) => {
              const effective = getEffectiveScheduleStatus(item);
              const statusMeta = SCHEDULE_STATUS_META[effective.status];

              return (
                <div
                  key={item.id}
                  className="rounded-xl border border-line bg-surface p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.course.code && (
                          <span className="font-mono text-[11px] font-medium text-ink-muted">
                            {item.course.code}
                          </span>
                        )}
                        {effective.status !== "normal" && (
                          <Badge className={statusMeta.badgeClass}>
                            {statusMeta.label}
                          </Badge>
                        )}
                      </div>
                      <h3 className="mt-1 text-sm font-semibold leading-snug">
                        {item.course.name}
                      </h3>
                    </div>
                    <span className="shrink-0 font-mono text-xs font-medium tabular-nums text-ink-muted">
                      {formatTimeShort(item.start_time)} sampai{" "}
                      {formatTimeShort(item.end_time)}
                    </span>
                  </div>

                  {effective.note && (
                    <p className="mt-2 rounded-md bg-amber-500/10 px-2.5 py-2 text-xs leading-relaxed">
                      {effective.note}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-ink-muted">
                    {item.room && (
                      <span className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.room}
                      </span>
                    )}
                    {item.course.lecturer_name && (
                      <span className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5" aria-hidden="true" />
                        {item.course.lecturer_name}
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCourse(item.course)}
                      className="text-xs font-medium text-brand-ink hover:underline"
                    >
                      Info mata kuliah
                    </button>
                    {item.meeting_url && effective.status === "online" && (
                      <a
                        href={item.meeting_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                      >
                        <Video className="h-3.5 w-3.5" aria-hidden="true" />
                        Gabung Meet
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Direktori Mata Kuliah Semester Ini */}
      <section className="space-y-3 rounded-xl border border-line bg-surface p-5">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight">
            Katalog mata kuliah
          </h2>
          <p className="mt-0.5 text-xs text-ink-muted">
            Pilih matkul untuk melihat dosen, PJ, dan tautan materi.
          </p>
          <Link
            href="/kontak"
            className="mt-1 inline-block py-0.5 text-xs font-medium text-brand-ink hover:underline"
          >
            Lihat semua kontak dosen
          </Link>
        </div>

        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <button
              key={course.id}
              type="button"
              onClick={() => setSelectedCourse(course)}
              className="rounded-lg border border-line p-3 text-left hover:border-brand/40 hover:bg-brand-soft/40"
            >
              <div className="flex items-baseline justify-between gap-2 text-[11px] text-ink-muted">
                <span className="font-mono font-medium">
                  {course.code ?? "-"}
                </span>
                <span className="tabular-nums">{course.credits} SKS</span>
              </div>
              <p className="mt-1 truncate text-sm font-medium">{course.name}</p>
              <p className="mt-0.5 truncate text-xs text-ink-muted">
                {course.lecturer_name ?? "Dosen belum diisi"}
              </p>
            </button>
          ))}
        </div>
      </section>

      {/* Dialog Detail Mata Kuliah */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <button
            type="button"
            aria-label="Tutup detail mata kuliah"
            onClick={() => setSelectedCourse(null)}
            className="absolute inset-0 bg-black/45"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="judul-dialog-matkul"
            className="relative w-full max-w-md space-y-4 rounded-xl border border-line bg-surface p-6 shadow-lg"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs font-medium text-ink-muted">
                  {selectedCourse.code ?? "MATKUL"} · {selectedCourse.credits}{" "}
                  SKS
                </p>
                <h3
                  id="judul-dialog-matkul"
                  className="mt-0.5 text-base font-semibold"
                >
                  {selectedCourse.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCourse(null)}
                aria-label="Tutup"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-ink-muted hover:bg-muted-bg"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <dl className="space-y-2 rounded-lg border border-line bg-canvas p-3.5 text-sm">
              <div className="flex items-center gap-2 text-ink-muted">
                <User className="h-4 w-4 shrink-0" aria-hidden="true" />
                <dt>Dosen</dt>
                <dd className="ml-auto text-right font-medium text-ink">
                  {selectedCourse.lecturer_name ?? "Belum diisi"}
                </dd>
              </div>
              {selectedCourse.lecturer_contact && (
                <div className="flex items-center gap-2 text-ink-muted">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <dt>Kontak</dt>
                  <dd className="ml-auto truncate text-right text-ink">
                    {selectedCourse.lecturer_contact}
                  </dd>
                </div>
              )}
              <div className="flex items-center gap-2 text-ink-muted">
                <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                <dt>PJ mata kuliah</dt>
                <dd className="ml-auto text-right font-medium text-ink">
                  {selectedCourse.pj_name ?? "Belum ditentukan"}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              {selectedCourse.drive_url && (
                <a
                  href={selectedCourse.drive_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-brand px-3.5 text-xs font-semibold text-white hover:bg-brand-hover"
                >
                  <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                  Folder materi
                </a>
              )}
              {selectedCourse.lms_url && (
                <a
                  href={selectedCourse.lms_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3.5 text-xs font-medium hover:bg-muted-bg"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  Buka LMS
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
