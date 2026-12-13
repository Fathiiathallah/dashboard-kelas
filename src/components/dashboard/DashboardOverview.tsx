"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  Circle,
  FolderOpen,
  Video,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useDoneTasks } from "@/hooks/use-done-tasks";
import {
  ASSIGNMENT_TYPE_META,
  DAY_NAMES,
  SCHEDULE_STATUS_META,
  cn,
  formatDateTimeID,
  formatTimeShort,
  getCountdownLabel,
  getCurrentTimeHHMM,
  getEffectiveScheduleStatus,
  getInitials,
  getTodayDayOfWeek,
} from "@/lib/utils";
import type {
  Announcement,
  AssignmentWithCourse,
  Course,
  ImportantLink,
  ScheduleWithCourse,
  Semester,
} from "@/types/database";

export function DashboardOverview({
  activeSemester,
  courses,
  schedules,
  assignments,
  announcements,
  links,
}: {
  activeSemester: Semester | null;
  courses: Course[];
  schedules: ScheduleWithCourse[];
  assignments: AssignmentWithCourse[];
  announcements: Announcement[];
  links: ImportantLink[];
}) {
  const { doneIds, toggleDone } = useDoneTasks();
  const [nowTime, setNowTime] = useState<string>("09:00");

  useEffect(() => {
    setNowTime(getCurrentTimeHHMM());
  }, []);

  const todayDay = getTodayDayOfWeek();
  const todayLabel = DAY_NAMES[todayDay] ?? "Minggu";
  const dateLabel = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
  }).format(new Date());

  const todaySchedules = useMemo(
    () =>
      schedules
        .filter((s) => s.day_of_week === todayDay)
        .sort((a, b) => a.start_time.localeCompare(b.start_time)),
    [schedules, todayDay]
  );

  const upcomingAssignments = useMemo(
    () =>
      assignments.filter((a) => new Date(a.due_at).getTime() >= Date.now()),
    [assignments]
  );

  const urgentAssignmentsCount = useMemo(
    () =>
      upcomingAssignments.filter((a) => getCountdownLabel(a.due_at).isUrgent)
        .length,
    [upcomingAssignments]
  );

  const completedUpcomingCount = useMemo(
    () => upcomingAssignments.filter((a) => doneIds.includes(a.id)).length,
    [upcomingAssignments, doneIds]
  );

  const progressPct =
    upcomingAssignments.length > 0
      ? Math.round((completedUpcomingCount / upcomingAssignments.length) * 100)
      : 100;

  const totalCredits = useMemo(
    () => courses.reduce((sum, c) => sum + (c.credits || 0), 0),
    [courses]
  );

  const activeAnnouncements = useMemo(() => {
    const nowIso = new Date().toISOString();
    return announcements.filter((a) => !a.expires_at || a.expires_at > nowIso);
  }, [announcements]);

  // Satu sorotan: kelas yang sedang/akan berlangsung, atau tenggat terdekat bila kelas habis.
  const liveClass = todaySchedules.find(
    (s) =>
      nowTime >= formatTimeShort(s.start_time) &&
      nowTime <= formatTimeShort(s.end_time)
  );
  const nextClass = todaySchedules.find(
    (s) => formatTimeShort(s.start_time) > nowTime
  );
  const focalClass = liveClass ?? nextClass;
  const focalDeadline = upcomingAssignments[0];

  return (
    <div className="space-y-10">
      {/* Kepala halaman: tanggal sebagai titik masuk tunggal */}
      <header>
        <h2 className="text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] sm:text-[56px]">
          {todayLabel}, {dateLabel}
        </h2>
        <p className="mt-4 max-w-[62ch] text-[15px] leading-relaxed text-ink-muted">
          {todaySchedules.length === 0 ? (
            "Tidak ada kelas hari ini"
          ) : (
            <>
              <span className="text-ink">{todaySchedules.length} kelas</span>{" "}
              dijadwalkan hari ini
            </>
          )}
          {urgentAssignmentsCount > 0 ? (
            <>
              , dan{" "}
              <span className="font-medium text-rose-600 dark:text-rose-400">
                {urgentAssignmentsCount} tugas mendesak
              </span>{" "}
              menunggu
            </>
          ) : (
            ", tidak ada tugas yang mendesak"
          )}
          . {courses.length} mata kuliah, {totalCredits} SKS semester ini
          {activeSemester ? ` (${activeSemester.name})` : ""}.
        </p>
      </header>

      {/* Sorotan tunggal, memakai aksen penuh */}
      {focalClass && (
        <section className="rounded-xl bg-brand p-6 text-white">
          <p className="text-xs font-medium text-white/90">
            {liveClass ? "Berlangsung sekarang" : "Kelas berikutnya"}
          </p>
          <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.01em]">
            {focalClass.course.name}
          </h3>
          <p className="mt-2 text-sm text-white/90">
            {formatTimeShort(focalClass.start_time)} sampai{" "}
            {formatTimeShort(focalClass.end_time)}
            {focalClass.room ? ` · ${focalClass.room}` : ""}
            {focalClass.course.lecturer_name
              ? ` · ${focalClass.course.lecturer_name}`
              : ""}
          </p>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {focalClass.meeting_url &&
              getEffectiveScheduleStatus(focalClass).status === "online" && (
                <a
                  href={focalClass.meeting_url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center gap-1.5 rounded-lg bg-white px-4 text-sm font-semibold text-brand hover:bg-white/90"
                >
                  <Video className="h-4 w-4" aria-hidden="true" />
                  Gabung Meet
                </a>
              )}
            {focalClass.course.drive_url && (
              <a
                href={focalClass.course.drive_url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-white/40 px-4 text-sm font-medium text-white hover:bg-white/10"
              >
                <FolderOpen className="h-4 w-4" aria-hidden="true" />
                Materi kelas
              </a>
            )}
            <Link
              href="/jadwal"
              className="inline-flex min-h-10 items-center px-1 text-sm font-medium text-white/90 underline-offset-4 hover:underline"
            >
              Lihat jadwal
            </Link>
          </div>
        </section>
      )}

      {!focalClass && focalDeadline && (
        <section className="rounded-xl bg-brand p-6 text-white">
          <p className="text-xs font-medium text-white/90">Tenggat terdekat</p>
          <h3 className="mt-1.5 text-2xl font-semibold tracking-[-0.01em]">
            {focalDeadline.title}
          </h3>
          <p className="mt-2 text-sm text-white/90">
            {focalDeadline.course.name} ·{" "}
            {formatDateTimeID(focalDeadline.due_at)} ·{" "}
            {getCountdownLabel(focalDeadline.due_at).label}
          </p>
          <Link
            href="/tugas"
            className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-white px-4 text-sm font-semibold text-brand hover:bg-white/90"
          >
            Buka daftar tugas
          </Link>
        </section>
      )}

      {/* Angka pendukung, satu baris, tanpa kotak */}
      <dl className="grid grid-cols-3 gap-x-6 rounded-xl bg-surface p-5">
        <div>
          <dt className="text-xs text-ink-muted">Tugas aktif</dt>
          <dd className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums">
            {upcomingAssignments.length}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Sudah selesai</dt>
          <dd className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums">
            {progressPct}%
          </dd>
          <p className="mt-1.5 text-xs tabular-nums text-ink-muted">
            {completedUpcomingCount} dari {upcomingAssignments.length}
          </p>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Beban semester</dt>
          <dd className="mt-1.5 text-[26px] font-semibold leading-none tabular-nums">
            {totalCredits}
            <span className="ml-1 text-sm font-medium text-ink-muted">SKS</span>
          </dd>
        </div>
      </dl>

      {/* Pengumuman */}
      {activeAnnouncements.length > 0 && (
        <section aria-labelledby="judul-pengumuman">
          <h2
            id="judul-pengumuman"
            className="text-base font-semibold tracking-tight"
          >
            Pengumuman
          </h2>
          <ul className="mt-3 space-y-2">
            {activeAnnouncements.slice(0, 2).map((ann) => (
              <li
                key={ann.id}
                className="rounded-lg bg-muted-bg/60 px-4 py-3.5"
              >
                <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <h3 className="text-sm font-semibold">{ann.title}</h3>
                  {ann.priority === "urgent" && (
                    <span className="text-xs font-medium text-rose-600 dark:text-rose-400">
                      Penting
                    </span>
                  )}
                  {ann.is_pinned && (
                    <span className="text-xs text-ink-muted">Disematkan</span>
                  )}
                </div>
                <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                  {ann.content}
                </p>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Agenda hari ini */}
        <section
          aria-labelledby="judul-agenda"
          className="rounded-xl border border-line bg-surface lg:col-span-7"
        >
          <div className="flex items-start justify-between gap-3 rounded-t-xl bg-muted-bg/60 px-5 py-3.5">
            <div>
              <h2
                id="judul-agenda"
                className="text-base font-semibold tracking-tight"
              >
                Agenda kuliah
              </h2>
              <p className="mt-0.5 text-xs text-ink-muted">
                Status diperbarui oleh Komting atau PJ mata kuliah.
              </p>
            </div>
            <Link
              href="/jadwal"
              className="shrink-0 py-1 text-xs font-medium text-brand-ink hover:underline"
            >
              Semua jadwal
            </Link>
          </div>

          {todaySchedules.length === 0 ? (
            <div className="px-5 py-10 text-center">
              <p className="text-sm font-medium">Tidak ada kuliah hari ini</p>
              <p className="mt-1 text-xs text-ink-muted">
                Waktu kosong bisa dipakai mencicil tugas atau membaca materi.
              </p>
            </div>
          ) : (
            <ul className="space-y-0.5 p-2">
              {todaySchedules.map((item) => {
                const effective = getEffectiveScheduleStatus(item);
                const statusMeta = SCHEDULE_STATUS_META[effective.status];
                const start = formatTimeShort(item.start_time);
                const end = formatTimeShort(item.end_time);
                const isLive =
                  effective.status !== "cancelled" &&
                  nowTime >= start &&
                  nowTime <= end;
                const isFinished = nowTime > end;

                return (
                  <li
                    key={item.id}
                    className={cn(
                      "rounded-lg px-3.5 py-3.5 transition-colors hover:bg-muted-bg/50",
                      isFinished && "opacity-70"
                    )}
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:gap-5">
                      <div className="shrink-0 sm:w-24">
                        <p className="font-mono text-sm font-semibold tabular-nums">
                          {start}
                        </p>
                        <p className="font-mono text-xs tabular-nums text-ink-muted">
                          sampai {end}
                        </p>
                        {isLive && (
                          <p className="mt-1 text-xs font-medium text-brand-ink">
                            Berlangsung
                          </p>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-semibold leading-snug">
                            {item.course.name}
                          </h3>
                          <Badge className={statusMeta.badgeClass}>
                            {statusMeta.label}
                          </Badge>
                        </div>

                        <p className="mt-1 text-xs text-ink-muted">
                          {item.course.code ? `${item.course.code} · ` : ""}
                          {item.course.credits} SKS
                          {item.room ? ` · ${item.room}` : ""}
                        </p>

                        {effective.note && (
                          <p className="mt-2 rounded-md bg-amber-500/10 px-2.5 py-2 text-xs leading-relaxed text-ink">
                            {effective.note}
                          </p>
                        )}

                        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                          <span className="flex items-center gap-2 text-xs text-ink-muted">
                            {item.course.lecturer_name && (
                              <>
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-muted-bg text-[11px] font-semibold text-ink">
                                  {getInitials(item.course.lecturer_name)}
                                </span>
                                {item.course.lecturer_name}
                              </>
                            )}
                          </span>

                          <span className="flex items-center gap-3">
                            {item.course.drive_url && (
                              <a
                                href={item.course.drive_url}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 text-xs font-medium hover:bg-muted-bg"
                              >
                                <FolderOpen
                                  className="h-3.5 w-3.5"
                                  aria-hidden="true"
                                />
                                Materi
                              </a>
                            )}
                            {item.meeting_url &&
                              effective.status === "online" && (
                                <a
                                  href={item.meeting_url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                                >
                                  <Video
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                  />
                                  Gabung Meet
                                </a>
                              )}
                          </span>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        {/* Deadline terdekat + tautan */}
        <div className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="judul-deadline"
            className="rounded-xl border border-line bg-surface"
          >
            <div className="flex items-start justify-between gap-3 rounded-t-xl bg-muted-bg/60 px-5 py-3.5">
              <div>
                <h2
                  id="judul-deadline"
                  className="text-base font-semibold tracking-tight"
                >
                  Deadline terdekat
                </h2>
                <p className="mt-0.5 text-xs text-ink-muted">
                  Centang untuk menandai selesai.
                </p>
              </div>
              <Link
                href="/tugas"
                className="shrink-0 py-1 text-xs font-medium text-brand-ink hover:underline"
              >
                Lihat semua
              </Link>
            </div>

            {upcomingAssignments.length === 0 ? (
              <div className="px-5 py-8 text-center">
                <p className="text-sm font-medium">Tidak ada tugas aktif</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Semua tugas sudah lewat tenggat atau ditandai selesai.
                </p>
              </div>
            ) : (
              <ul className="space-y-0.5 p-2">
                {upcomingAssignments.slice(0, 5).map((task) => {
                  const isDone = doneIds.includes(task.id);
                  const countdown = getCountdownLabel(task.due_at);
                  const typeMeta =
                    ASSIGNMENT_TYPE_META[task.type] ??
                    ASSIGNMENT_TYPE_META.tugas;

                  return (
                    <li
                      key={task.id}
                      className={cn(
                        "flex items-start gap-3 rounded-lg px-3.5 py-3 transition-colors hover:bg-muted-bg/50",
                        isDone && "opacity-60"
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => toggleDone(task.id)}
                        aria-label={
                          isDone
                            ? `Tandai ${task.title} belum selesai`
                            : `Tandai ${task.title} selesai`
                        }
                        aria-pressed={isDone}
                        className="-m-2 shrink-0 p-2"
                      >
                        {isDone ? (
                          <CheckCircle2
                            className="h-[18px] w-[18px] text-brand"
                            aria-hidden="true"
                          />
                        ) : (
                          <Circle
                            className="h-[18px] w-[18px] text-ink-muted"
                            aria-hidden="true"
                          />
                        )}
                      </button>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-xs text-ink-muted">
                            {typeMeta.label}
                          </span>
                          <span
                            className={cn(
                              "shrink-0 text-xs tabular-nums",
                              countdown.isUrgent
                                ? "font-medium text-rose-600 dark:text-rose-400"
                                : "text-ink-muted"
                            )}
                          >
                            {countdown.label}
                          </span>
                        </div>
                        <p
                          className={cn(
                            "mt-0.5 text-sm font-medium leading-snug",
                            isDone && "line-through"
                          )}
                        >
                          {task.title}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-ink-muted">
                          {task.course.name} · {formatDateTimeID(task.due_at)}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {links.length > 0 && (
            <section aria-labelledby="judul-tautan">
              <div className="flex items-baseline justify-between gap-3">
                <h2
                  id="judul-tautan"
                  className="text-base font-semibold tracking-tight"
                >
                  Tautan kelas
                </h2>
                <Link
                  href="/materi"
                  className="py-1 text-xs font-medium text-brand-ink hover:underline"
                >
                  Semua materi
                </Link>
              </div>

              <ul className="mt-2 space-y-0.5">
                {links.map((link) => (
                  <li key={link.id}>
                    <a
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted-bg/60 hover:text-brand-ink"
                    >
                      <span className="min-w-0 truncate">{link.label}</span>
                      <span className="flex shrink-0 items-center gap-1 text-xs capitalize text-ink-muted">
                        {link.category}
                        <ArrowUpRight
                          className="h-3.5 w-3.5"
                          aria-hidden="true"
                        />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
