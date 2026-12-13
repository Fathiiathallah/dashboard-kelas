"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type { ImportantLink, LinkCategory } from "@/types/database";

export function LinkManager({
  links,
  semesterId,
}: {
  links: ImportantLink[];
  semesterId: string | null;
}) {
  const router = useRouter();
  const [label, setLabel] = useState("");
  const [url, setUrl] = useState("");
  const [category, setCategory] = useState<LinkCategory>("akademik");
  const [scopeSemester, setScopeSemester] = useState(false);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!label || !url) return;

    const supabase = createClient();
    await supabase.from("important_links").insert({
      label,
      url,
      category,
      semester_id: scopeSemester ? semesterId : null,
      sort_order: links.length + 1,
    });

    setLabel("");
    setUrl("");
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    const supabase = createClient();
    await supabase.from("important_links").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Kelola Link Penting
        </h1>
        <p className="text-sm text-ink-muted">
          Tautan cepat menuju SIAKAD, LMS, Google Drive kelas, atau grup komunikasi.
        </p>
      </div>

      <form
        onSubmit={handleAdd}
        className="rounded-2xl border border-line bg-surface p-5 space-y-4"
      >
        <div className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            required
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="Label (misal SIAKAD)"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="url"
            required
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://..."
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as LinkCategory)}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          >
            <option value="akademik">Akademik</option>
            <option value="materi">Materi</option>
            <option value="komunikasi">Komunikasi</option>
            <option value="lainnya">Lainnya</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <label className="inline-flex items-center gap-2 text-xs text-ink-muted cursor-pointer">
            <input
              type="checkbox"
              checked={scopeSemester}
              onChange={(e) => setScopeSemester(e.target.checked)}
              className="accent-brand"
            />
            Khusus semester aktif saja
          </label>

          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Link
          </button>
        </div>
      </form>

      <div className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {links.map((link) => (
          <div
            key={link.id}
            className="flex items-center justify-between px-4 py-3 text-sm"
          >
            <div className="min-w-0">
              <p className="font-semibold">
                {link.label}{" "}
                <span className="text-xs font-normal text-ink-muted">
                  ({link.category})
                </span>
              </p>
              <p className="text-xs text-ink-muted truncate">{link.url}</p>
            </div>
            <button
              type="button"
              onClick={() => handleDelete(link.id)}
              className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
