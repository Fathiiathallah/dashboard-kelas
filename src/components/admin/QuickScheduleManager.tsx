"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  DAY_NAMES,
  SCHEDULE_STATUS_META,
  formatTimeShort,
  getTodayIsoDate,
} from "@/lib/utils";
import type { ScheduleStatus, ScheduleWithCourse } from "@/types/database";

export function QuickScheduleManager({
  schedules,
}: {
  schedules: ScheduleWithCourse[];
}) {
  const router = useRouter();
  const today = getTodayIsoDate();
  const [savingId, setSavingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [drafts, setDrafts] = useState<
    Record<
      string,
      {
        status: ScheduleStatus;
        status_note: string;
        status_date: string;
        meeting_url: string;
      }
    >
  >(() =>
    Object.fromEntries(
      schedules.map((s) => [
        s.id,
        {
          status: s.status,
          status_note: s.status_note ?? "",
          status_date: s.status_date ?? today,
          meeting_url: s.meeting_url ?? "",
        },
      ])
    )
  );

  const updateDraft = (
    id: string,
    patch: Partial<{
      status: ScheduleStatus;
      status_note: string;
      status_date: string;
      meeting_url: string;
    }>
  ) => {
    setDrafts((prev) => ({
      ...prev,
      [id]: { ...prev[id], ...patch },
    }));
  };

  const handleSave = async (scheduleId: string) => {
    const draft = drafts[scheduleId];
    if (!draft) return;

    setSavingId(scheduleId);
    setFeedback(null);

    const supabase = createClient();
    const { error } = await supabase
      .from("schedules")
      .update({
        status: draft.status,
        status_note: draft.status === "normal" ? null : draft.status_note || null,
        status_date: draft.status === "normal" ? null : draft.status_date || today,
        meeting_url: draft.meeting_url || null,
      })
      .eq("id", scheduleId);

    setSavingId(null);

    if (error) {
      setFeedback(`Gagal menyimpan: ${error.message}`);
      return;
    }

    setFeedback("Status jadwal berhasil diperbarui.");
    router.refresh();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Update Status Kelas
        </h1>
        <p className="text-sm text-ink-muted">
          Ubah status pertemuan jika ada kelas online, pindah ruang, atau kelas kosong pada tanggal tertentu.
        </p>
      </div>

      {feedback && (
        <div className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm">
          {feedback}
        </div>
      )}

      {schedules.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
          Belum ada jadwal yang bisa kamu kelola. Hubungi Komting jika kamu belum ditugaskan sebagai PJ Matkul.
        </div>
      ) : (
        <div className="space-y-4">
          {schedules.map((sch) => {
            const draft = drafts[sch.id];
            const statusMeta = SCHEDULE_STATUS_META[draft.status];

            return (
              <div
                key={sch.id}
                className="rounded-2xl border border-line bg-surface p-4 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-ink-muted">
                      {DAY_NAMES[sch.day_of_week]} •{" "}
                      {formatTimeShort(sch.start_time)} –{" "}
                      {formatTimeShort(sch.end_time)} • {sch.room ?? "-"}
                    </p>
                    <h2 className="font-bold text-base mt-0.5">
                      {sch.course.name}
                    </h2>
                  </div>
                  <span
                    className={`rounded-md border px-2.5 py-0.5 text-xs font-medium ${statusMeta.badgeClass}`}
                  >
                    {statusMeta.label}
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1">
                      Status Pertemuan
                    </label>
                    <select
                      value={draft.status}
                      onChange={(e) =>
                        updateDraft(sch.id, {
                          status: e.target.value as ScheduleStatus,
                        })
                      }
                      className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                    >
                      <option value="normal">Normal (Sesuai Jadwal)</option>
                      <option value="online">Online (Zoom / GMeet)</option>
                      <option value="moved">Pindah Ruang / Jam</option>
                      <option value="cancelled">Kosong / Dibatalkan</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1">
                      Berlaku Pada Tanggal
                    </label>
                    <input
                      type="date"
                      value={draft.status_date}
                      disabled={draft.status === "normal"}
                      onChange={(e) =>
                        updateDraft(sch.id, { status_date: e.target.value })
                      }
                      className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1">
                      Catatan Status (Opsional)
                    </label>
                    <input
                      type="text"
                      value={draft.status_note}
                      disabled={draft.status === "normal"}
                      onChange={(e) =>
                        updateDraft(sch.id, { status_note: e.target.value })
                      }
                      placeholder="Misal: Pindah ke R.304 / Tugas mandiri"
                      className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm disabled:opacity-50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-ink-muted mb-1">
                      Link Meeting (Jika Online)
                    </label>
                    <input
                      type="url"
                      value={draft.meeting_url}
                      onChange={(e) =>
                        updateDraft(sch.id, { meeting_url: e.target.value })
                      }
                      placeholder="https://meet.google.com/..."
                      className="w-full rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={savingId === sch.id}
                    onClick={() => handleSave(sch.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-60 cursor-pointer"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {savingId === sch.id ? "Menyimpan..." : "Simpan Status"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
