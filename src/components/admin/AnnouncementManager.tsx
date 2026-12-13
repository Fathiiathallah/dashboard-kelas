"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pin, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { Announcement, AnnouncementPriority } from "@/types/database";

export function AnnouncementManager({
  announcements,
  semesterId,
  userId,
}: {
  announcements: Announcement[];
  semesterId: string;
  userId: string;
}) {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [priority, setPriority] = useState<AnnouncementPriority>("normal");
  const [isPinned, setIsPinned] = useState(true);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!semesterId || !title || !content) return;

    setLoading(true);
    const supabase = createClient();
    await supabase.from("announcements").insert({
      semester_id: semesterId,
      title,
      content,
      priority,
      is_pinned: isPinned,
      created_by: userId,
    });
    setLoading(false);
    setTitle("");
    setContent("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("announcements").delete().eq("id", id);
    router.refresh();
  };

  const handleTogglePin = async (ann: Announcement) => {
    const supabase = createClient();
    await supabase
      .from("announcements")
      .update({ is_pinned: !ann.is_pinned })
      .eq("id", ann.id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Pengumuman Kelas</h1>
        <p className="text-sm text-ink-muted">
          Buat info penting yang tampil di bagian atas beranda mahasiswa.
        </p>
      </div>

      <form
        onSubmit={handleCreate}
        className="rounded-2xl border border-line bg-surface p-5 space-y-4"
      >
        <h2 className="font-bold text-base">Buat Pengumuman Baru</h2>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Judul Pengumuman
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Contoh: Besok Kuliah PBO Pindah ke Lab 1"
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Prioritas
            </label>
            <select
              value={priority}
              onChange={(e) =>
                setPriority(e.target.value as AnnouncementPriority)
              }
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            >
              <option value="normal">Normal</option>
              <option value="urgent">Mendesak (Merah)</option>
            </select>
          </div>

          <div className="flex items-end pb-2">
            <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={isPinned}
                onChange={(e) => setIsPinned(e.target.checked)}
                className="accent-brand"
              />
              Sematkan di Beranda (Pinned)
            </label>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-ink-muted mb-1">
              Isi Pengumuman
            </label>
            <textarea
              rows={3}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Tulis informasi detail di sini..."
              className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading || !semesterId}
          className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          {loading ? "Memposting..." : "Posting Pengumuman"}
        </button>
      </form>

      <div className="space-y-3">
        {announcements.map((ann) => (
          <div
            key={ann.id}
            className="flex items-start justify-between gap-3 rounded-2xl border border-line bg-surface p-4"
          >
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-sm">{ann.title}</h3>
                {ann.is_pinned && (
                  <span className="rounded-md bg-brand-soft px-2 py-0.5 text-[11px] font-medium text-brand-ink">
                    Pinned
                  </span>
                )}
              </div>
              <p className="text-xs text-ink-muted mt-1">{ann.content}</p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => handleTogglePin(ann)}
                aria-label="Toggle pin"
                className="rounded-lg p-2 text-ink-muted hover:bg-muted-bg cursor-pointer"
              >
                <Pin className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(ann.id)}
                aria-label="Hapus pengumuman"
                className="rounded-lg p-2 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
