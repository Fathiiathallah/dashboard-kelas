import type { Schedule, ScheduleStatus } from "@/types/database";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export const DAY_NAMES: Record<number, string> = {
  1: "Senin",
  2: "Selasa",
  3: "Rabu",
  4: "Kamis",
  5: "Jumat",
  6: "Sabtu",
};

export function getTodayIsoDate(timeZone = "Asia/Jakarta"): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/**
 * Mengembalikan hari 1 (Senin) .. 6 (Sabtu), atau 7 untuk Minggu.
 */
export function getTodayDayOfWeek(timeZone = "Asia/Jakarta"): number {
  const weekday = new Intl.DateTimeFormat("en-US", {
    timeZone,
    weekday: "short",
  }).format(new Date());

  const map: Record<string, number> = {
    Mon: 1,
    Tue: 2,
    Wed: 3,
    Thu: 4,
    Fri: 5,
    Sat: 6,
    Sun: 7,
  };

  return map[weekday] ?? 1;
}

export function formatTimeShort(time: string): string {
  return time.slice(0, 5);
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .replace(/^(Dr\.|Prof\.|Ir\.)\s*/i, "")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

export function getCurrentTimeHHMM(timeZone = "Asia/Jakarta"): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function formatDateTimeID(isoString: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(isoString));
}

export function getCountdownLabel(isoString: string): {
  label: string;
  isUrgent: boolean;
  isOverdue: boolean;
} {
  const now = Date.now();
  const target = new Date(isoString).getTime();
  const diffMs = target - now;

  if (diffMs < 0) {
    return { label: "Sudah lewat", isUrgent: false, isOverdue: true };
  }

  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffHours / 24);

  if (diffHours < 1) {
    const mins = Math.max(1, Math.floor(diffMs / (1000 * 60)));
    return { label: `${mins} menit lagi`, isUrgent: true, isOverdue: false };
  }
  if (diffHours < 24) {
    return { label: `${diffHours} jam lagi`, isUrgent: true, isOverdue: false };
  }
  if (diffDays === 1) {
    return { label: "Besok", isUrgent: true, isOverdue: false };
  }
  if (diffDays <= 3) {
    return { label: `H-${diffDays}`, isUrgent: true, isOverdue: false };
  }

  return { label: `H-${diffDays}`, isUrgent: false, isOverdue: false };
}

/**
 * Status khusus jadwal hanya berlaku pada `status_date` yang cocok dengan hari ini.
 * Jika tanggalnya sudah lewat atau kosong (untuk non-normal), otomatis kembali ke 'normal'.
 */
export function getEffectiveScheduleStatus(schedule: Schedule): {
  status: ScheduleStatus;
  note: string | null;
} {
  if (schedule.status === "normal") {
    return { status: "normal", note: null };
  }

  const today = getTodayIsoDate();
  if (schedule.status_date && schedule.status_date === today) {
    return { status: schedule.status, note: schedule.status_note };
  }

  return { status: "normal", note: null };
}

export const SCHEDULE_STATUS_META: Record<
  ScheduleStatus,
  { label: string; badgeClass: string }
> = {
  normal: {
    label: "Normal",
    badgeClass: "border-line text-ink-muted",
  },
  online: {
    label: "Online",
    badgeClass: "border-brand/30 bg-brand-soft text-brand-ink",
  },
  moved: {
    label: "Pindah ruang",
    badgeClass:
      "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
  },
  cancelled: {
    label: "Kosong",
    badgeClass:
      "border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300",
  },
};

// Tipe tugas dibedakan lewat teks, bukan warna: satu label netral untuk semua.
export const ASSIGNMENT_TYPE_META: Record<
  string,
  { label: string; badgeClass: string }
> = {
  tugas: { label: "Tugas", badgeClass: "border-line text-ink-muted" },
  praktikum: { label: "Praktikum", badgeClass: "border-line text-ink-muted" },
  kuis: { label: "Kuis", badgeClass: "border-line text-ink-muted" },
  proyek: { label: "Proyek", badgeClass: "border-line text-ink-muted" },
  ujian: { label: "Ujian", badgeClass: "border-line text-ink-muted" },
};
