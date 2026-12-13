"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * Progres tugas pribadi disimpan di localStorage (bukan di database),
 * supaya dashboard tetap bisa dipakai tanpa login mahasiswa.
 */
export const DONE_TASKS_STORAGE_KEY = "dashboard-kelas-done-tasks";

export function useDoneTasks() {
  const [doneIds, setDoneIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(DONE_TASKS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : null;
      if (Array.isArray(parsed)) {
        setDoneIds(parsed.filter((id): id is string => typeof id === "string"));
      }
    } catch {
      // Storage tidak tersedia (mode privat): progres cukup hidup di memori.
    }
  }, []);

  const toggleDone = useCallback((id: string) => {
    setDoneIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem(DONE_TASKS_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Lewati; state di memori tetap benar untuk sesi ini.
      }
      return next;
    });
  }, []);

  return { doneIds, toggleDone };
}
