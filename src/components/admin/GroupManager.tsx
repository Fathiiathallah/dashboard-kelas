"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Course, GroupWithMembers } from "@/types/database";

export function GroupManager({
  groups,
  courses,
}: {
  groups: GroupWithMembers[];
  courses: Course[];
}) {
  const router = useRouter();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [groupName, setGroupName] = useState("");
  const [topic, setTopic] = useState("");
  const [membersRaw, setMembersRaw] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !groupName) return;

    setLoading(true);
    const supabase = createClient();

    const { data: createdGroup, error } = await supabase
      .from("course_groups")
      .insert({
        course_id: courseId,
        group_name: groupName,
        topic: topic || null,
      })
      .select("id")
      .single();

    if (!error && createdGroup) {
      const lines = membersRaw
        .split("\n")
        .map((l) => l.trim())
        .filter(Boolean);

      if (lines.length > 0) {
        const rows = lines.map((line) => {
          const [namePart, nimPart] = line.split("-").map((s) => s.trim());
          return {
            group_id: createdGroup.id,
            student_name: namePart,
            student_nim: nimPart || null,
          };
        });
        await supabase.from("group_members").insert(rows);
      }
    }

    setLoading(false);
    setGroupName("");
    setTopic("");
    setMembersRaw("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("course_groups").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kelola Kelompok</h1>
        <p className="text-sm text-ink-muted">
          Input kelompok per mata kuliah. Kamu bisa paste daftar anggota sekaligus (satu baris per mahasiswa).
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-line bg-surface p-5 space-y-4"
      >
        <h2 className="font-bold text-base">Tambah Kelompok Baru</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Mata Kuliah
            </label>
            <select
              required
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Nama Kelompok
            </label>
            <input
              type="text"
              required
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Contoh: Kelompok 1"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Topik / Judul Proyek (Opsional)
            </label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Contoh: Aplikasi Antrean Klinik"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Daftar Anggota (format per baris:{" "}
              <code className="font-mono">Nama - NIM</code> atau cukup{" "}
              <code className="font-mono">Nama</code>)
            </label>
            <textarea
              rows={4}
              value={membersRaw}
              onChange={(e) => setMembersRaw(e.target.value)}
              placeholder={"Andi Pratama - 2401001\nSiti Rahmawati - 2401008"}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || courses.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {loading ? "Menyimpan..." : "Simpan Kelompok"}
        </button>
      </form>

      <div className="grid gap-3 sm:grid-cols-2">
        {groups.map((grp) => (
          <div
            key={grp.id}
            className="rounded-2xl border border-line bg-surface p-4 space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs font-medium text-brand-ink">
                  {grp.course.name}
                </p>
                <h3 className="font-bold text-sm">{grp.group_name}</h3>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(grp.id)}
                aria-label="Hapus kelompok"
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
            {grp.topic && (
              <p className="text-xs text-ink-muted">Topik: {grp.topic}</p>
            )}
            <ul className="text-xs space-y-1 pt-1 border-t border-line">
              {grp.members.map((m) => (
                <li key={m.id}>
                  {m.student_name}
                  {m.student_nim ? ` (${m.student_nim})` : ""}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
