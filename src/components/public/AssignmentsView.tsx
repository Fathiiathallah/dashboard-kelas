"use client";

import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Circle,
  ExternalLink,
  Search,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { useDoneTasks } from "@/hooks/use-done-tasks";
import {
  ASSIGNMENT_TYPE_META,
  cn,
  formatDateTimeID,
  getCountdownLabel,
} from "@/lib/utils";
import type { AssignmentWithCourse, Course } from "@/types/database";

type StatusFilter = "active" | "done" | "overdue" | "all";

export function AssignmentsView({
  assignments,
  courses,
}: {
  assignments: AssignmentWithCourse[];
  courses: Course[];
}) {
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("active");
  const [search, setSearch] = useState("");
  const { doneIds, toggleDone } = useDoneTasks();

  const stats = useMemo(() => {
    const now = Date.now();
    const active = assignments.filter((a) => new Date(a.due_at).getTime() >= now);
    const urgent = active.filter((a) => getCountdownLabel(a.due_at).isUrgent);
    const done = assignments.filter((a) => doneIds.includes(a.id));
    return {
      active: active.length,
      urgent: urgent.length,
      done: done.length,
    };
  }, [assignments, doneIds]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const now = Date.now();

    return assignments.filter((a) => {
      if (selectedCourse !== "all" && a.course_id !== selectedCourse) return false;
      if (selectedType !== "all" && a.type !== selectedType) return false;

      const isOverdue = new Date(a.due_at).getTime() < now;
      const isDone = doneIds.includes(a.id);

      if (statusFilter === "active" && isOverdue) return false;
      if (statusFilter === "done" && !isDone) return false;
      if (statusFilter === "overdue" && !isOverdue) return false;

      if (q) {
        const matchTitle = a.title.toLowerCase().includes(q);
        const matchCourse = a.course.name.toLowerCase().includes(q);
        if (!matchTitle && !matchCourse) return false;
      }
      return true;
    });
  }, [assignments, selectedCourse, selectedType, statusFilter, search, doneIds]);

  return (
    <div className="space-y-6">
      {/* Ringkasan singkat, satu strip */}
      <dl className="grid grid-cols-3 gap-x-6 rounded-xl bg-surface p-5">
        <div>
          <dt className="text-xs text-ink-muted">Tugas aktif</dt>
          <dd className="mt-1 text-[22px] font-semibold leading-none tabular-nums">
            {stats.active}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Mendesak</dt>
          <dd className="mt-1 text-[22px] font-semibold leading-none tabular-nums">
            {stats.urgent}
          </dd>
          <p className="mt-1.5 text-xs text-ink-muted">tenggat 3 hari</p>
        </div>
        <div>
          <dt className="text-xs text-ink-muted">Sudah ditandai</dt>
          <dd className="mt-1 text-[22px] font-semibold leading-none tabular-nums">
            {stats.done}
          </dd>
          <p className="mt-1.5 text-xs text-ink-muted">dari perangkat ini</p>
        </div>
      </dl>

      {/* Filter */}
      <div className="space-y-3 rounded-xl border border-line bg-surface p-4">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "active", label: "Aktif" },
              { id: "done", label: "Selesai" },
              { id: "overdue", label: "Lewat tenggat" },
              { id: "all", label: "Semua" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              aria-pressed={statusFilter === tab.id}
              className={cn(
                "min-h-9 rounded-lg px-3 text-xs font-medium transition-colors",
                statusFilter === tab.id
                  ? "bg-brand text-white"
                  : "text-ink-muted hover:bg-muted-bg hover:text-ink"
              )}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="relative sm:col-span-2">
            <Search
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul tugas atau mata kuliah"
              aria-label="Cari tugas"
              className="min-h-10 w-full rounded-lg border border-line bg-canvas py-2 pl-9 pr-3 text-sm"
            />
          </div>

          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            aria-label="Filter mata kuliah"
            className="min-h-10 rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
          >
            <option value="all">Semua matkul</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            aria-label="Filter jenis tugas"
            className="min-h-10 rounded-lg border border-line bg-canvas px-3 py-2 text-sm"
          >
            <option value="all">Semua jenis</option>
            <option value="tugas">Tugas</option>
            <option value="praktikum">Praktikum</option>
            <option value="kuis">Kuis</option>
            <option value="proyek">Proyek</option>
            <option value="ujian">Ujian</option>
          </select>
        </div>
      </div>

      {/* Daftar tugas */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm font-medium">
            {search.trim()
              ? `Tidak ada tugas yang cocok dengan "${search.trim()}".`
              : "Tidak ada tugas pada filter ini."}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Coba ganti filter atau kosongkan kata kunci.
          </p>
        </div>
      ) : (
        <ul className="rounded-xl bg-surface p-2">
          {filtered.map((task) => {
            const isDone = doneIds.includes(task.id);
            const countdown = getCountdownLabel(task.due_at);
            const typeMeta =
              ASSIGNMENT_TYPE_META[task.type] ?? ASSIGNMENT_TYPE_META.tugas;

            return (
              <li
                key={task.id}
                className={cn(
                  "flex items-start gap-3.5 rounded-lg px-3.5 py-4 transition-colors hover:bg-muted-bg/50",
                  isDone && "opacity-60"
                )}
              >
                <button
                  type="button"
                  onClick={() => toggleDone(task.id)}
                  aria-label={
                    isDone ? "Tandai belum selesai" : "Tandai sudah selesai"
                  }
                  className="-m-2 mt-0 shrink-0 p-2 cursor-pointer"
                >
                  {isDone ? (
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  ) : (
                    <Circle className="h-5 w-5 text-ink-muted hover:text-brand-ink" />
                  )}
                </button>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className={typeMeta.badgeClass}>
                        {typeMeta.label}
                      </Badge>
                      <span className="text-xs font-semibold text-ink-muted">
                        {task.course.name}
                      </span>
                    </div>

                    <span
                      className={cn(
                        "text-xs tabular-nums",
                        countdown.isOverdue
                          ? "text-ink-muted"
                          : countdown.isUrgent
                            ? "font-medium text-rose-600 dark:text-rose-400"
                            : "text-ink-muted"
                      )}
                    >
                      {countdown.label}
                    </span>
                  </div>

                  <h3
                    className={cn(
                      "mt-1 text-sm font-medium leading-snug",
                      isDone && "line-through"
                    )}
                  >
                    {task.title}
                  </h3>

                  {task.description && (
                    <p className="mt-1 text-[13px] leading-relaxed text-ink-muted">
                      {task.description}
                    </p>
                  )}

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-ink-muted">
                    <span>Tenggat {formatDateTimeID(task.due_at)}</span>
                    {task.submission_url && (
                      <a
                        href={task.submission_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-2.5 font-medium text-brand-ink hover:bg-brand-soft"
                      >
                        Kumpulkan tugas
                        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
