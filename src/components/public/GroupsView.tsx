"use client";

import { useMemo, useState } from "react";
import { Search, Users } from "lucide-react";
import { getInitials } from "@/lib/utils";
import type { Course, GroupWithMembers } from "@/types/database";

export function GroupsView({
  groups,
  courses,
}: {
  groups: GroupWithMembers[];
  courses: Course[];
}) {
  const [selectedCourse, setSelectedCourse] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return groups.filter((g) => {
      if (selectedCourse !== "all" && g.course_id !== selectedCourse) {
        return false;
      }
      if (!q) return true;
      const inGroup =
        g.group_name.toLowerCase().includes(q) ||
        (g.topic?.toLowerCase().includes(q) ?? false);
      const inMembers = g.members.some(
        (m) =>
          m.student_name.toLowerCase().includes(q) ||
          (m.student_nim?.toLowerCase().includes(q) ?? false)
      );
      return inGroup || inMembers;
    });
  }, [groups, selectedCourse, search]);

  return (
    <div className="space-y-6">
      <div className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-3">
        <div className="relative sm:col-span-2">
          <Search
            className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama mahasiswa, NIM, atau topik"
            aria-label="Cari kelompok"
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
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm font-medium">
            {search.trim()
              ? `Tidak ada kelompok dengan "${search.trim()}".`
              : "Belum ada kelompok pada mata kuliah ini."}
          </p>
          <p className="mt-1 text-xs text-ink-muted">
            Ganti filter, atau minta Komting mengisi pembagian kelompok.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {filtered.map((group) => (
            <div
              key={group.id}
              className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface"
            >
              <div className="flex items-start justify-between gap-2 rounded-t-xl bg-muted-bg/60 px-4 py-3">
                <div className="min-w-0">
                  <p className="truncate text-xs text-ink-muted">
                    {group.course.name}
                  </p>
                  <h3 className="mt-0.5 text-sm font-semibold">
                    {group.group_name}
                  </h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-1 text-xs text-ink-muted">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  {group.members.length} anggota
                </span>
              </div>

              <div className="flex-1 space-y-3 p-4">
                {group.topic && (
                  <p className="text-xs text-ink-muted">
                    Topik{" "}
                    <span className="font-medium text-ink">{group.topic}</span>
                  </p>
                )}

                <ul className="space-y-0.5">
                  {group.members.map((member) => {
                    const isMatch =
                      search.trim() &&
                      (member.student_name
                        .toLowerCase()
                        .includes(search.trim().toLowerCase()) ||
                        (member.student_nim
                          ?.toLowerCase()
                          .includes(search.trim().toLowerCase()) ??
                          false));

                    return (
                      <li
                        key={member.id}
                        className="flex items-center justify-between py-2"
                      >
                        <div className="flex items-center gap-2.5">
                          <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-muted-bg text-[11px] font-medium text-ink-muted">
                            {getInitials(member.student_name)}
                          </span>
                          <span
                            className={
                              isMatch
                                ? "font-semibold text-brand-ink"
                                : "font-medium text-ink"
                            }
                          >
                            {member.student_name}
                          </span>
                        </div>
                        {member.student_nim && (
                          <span className="font-mono text-xs tabular-nums text-ink-muted">
                            {member.student_nim}
                          </span>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
