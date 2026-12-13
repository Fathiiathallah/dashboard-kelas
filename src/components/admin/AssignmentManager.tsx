"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ASSIGNMENT_TYPE_META, formatDateTimeID } from "@/lib/utils";
import type {
  AssignmentType,
  AssignmentWithCourse,
  Course,
} from "@/types/database";

export function AssignmentManager({
  assignments,
  courses,
  userId,
}: {
  assignments: AssignmentWithCourse[];
  courses: Course[];
  userId: string;
}) {
  const router = useRouter();
  const [courseId, setCourseId] = useState(courses[0]?.id ?? "");
  const [title, setTitle] = useState("");
  const [type, setType] = useState<AssignmentType>("tugas");
  const [dueAt, setDueAt] = useState("");
  const [submissionUrl, setSubmissionUrl] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId || !title || !dueAt) return;

    setLoading(true);
    setError(null);
    const supabase = createClient();
    const { error: insertErr } = await supabase.from("assignments").insert({
      course_id: courseId,
      title,
      type,
      due_at: new Date(dueAt).toISOString(),
      submission_url: submissionUrl || null,
      description: description || null,
      created_by: userId,
    });

    setLoading(false);
    if (insertErr) {
      setError(insertErr.message);
      return;
    }

    setTitle("");
    setDescription("");
    setSubmissionUrl("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("assignments").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Kelola Tugas & Ujian</h1>
        <p className="text-sm text-ink-muted">
          Tambahkan tugas, praktikum, kuis, atau jadwal ujian untuk mata kuliah yang kamu kelola.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-line bg-surface p-5 space-y-4"
      >
        <h2 className="font-bold text-base">Tambah Tugas Baru</h2>
        {error && (
          <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>
        )}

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
              Jenis
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as AssignmentType)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            >
              <option value="tugas">Tugas</option>
              <option value="praktikum">Praktikum</option>
              <option value="kuis">Kuis</option>
              <option value="proyek">Proyek</option>
              <option value="ujian">Ujian</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Judul Tugas
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Laporan Praktikum Modul 3"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Deadline
            </label>
            <input
              type="datetime-local"
              required
              value={dueAt}
              onChange={(e) => setDueAt(e.target.value)}
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Link Pengumpulan (Opsional)
            </label>
            <input
              type="url"
              value={submissionUrl}
              onChange={(e) => setSubmissionUrl(e.target.value)}
              placeholder="https://lms.kampus.ac.id/..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Catatan / Instruksi (Opsional)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Format file, ketentuan kelompok, dll."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || courses.length === 0}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {loading ? "Menambahkan..." : "Tambah Tugas"}
        </button>
      </form>

      {/* List Tugas */}
      <div className="space-y-3">
        <h2 className="font-bold text-base">
          Daftar Tugas ({assignments.length})
        </h2>
        {assignments.map((task) => {
          const meta = ASSIGNMENT_TYPE_META[task.type] ?? ASSIGNMENT_TYPE_META.tugas;
          return (
            <div
              key={task.id}
              className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
            >
              <div>
                <div className="flex items-center gap-2 text-xs">
                  <span className={`rounded-md border px-2 py-0.5 font-medium ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                  <span className="text-ink-muted">{task.course.name}</span>
                </div>
                <p className="font-bold text-sm mt-1">{task.title}</p>
                <p className="text-xs text-ink-muted mt-0.5">
                  Deadline: {formatDateTimeID(task.due_at)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(task.id)}
                aria-label="Hapus tugas"
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
