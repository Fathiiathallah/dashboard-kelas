import Link from "next/link";
import { Mail, MessageCircle, User } from "lucide-react";
import { getClassData } from "@/lib/data";
import { getInitials } from "@/lib/utils";
import type { Course } from "@/types/database";

type Lecturer = {
  name: string;
  contact: string | null;
  courses: Course[];
};

function contactTarget(contact: string | null) {
  if (!contact) return { kind: "none" as const, href: null, label: null };

  const trimmed = contact.trim();
  if (trimmed.includes("@")) {
    return { kind: "email" as const, href: `mailto:${trimmed}`, label: trimmed };
  }

  const digits = trimmed.replace(/[^\d]/g, "");
  if (digits.length >= 8) {
    return {
      kind: "phone" as const,
      href: `https://wa.me/${digits.replace(/^0/, "62")}`,
      label: trimmed,
    };
  }

  return { kind: "none" as const, href: null, label: trimmed };
}

export default async function KontakPage() {
  const { courses, activeSemester, isDemo } = await getClassData();

  const byLecturer = new Map<string, Lecturer>();
  for (const course of courses) {
    const name = course.lecturer_name?.trim() || "Dosen belum diisi";
    const entry = byLecturer.get(name) ?? {
      name,
      contact: course.lecturer_contact ?? null,
      courses: [],
    };
    if (!entry.contact && course.lecturer_contact) {
      entry.contact = course.lecturer_contact;
    }
    entry.courses.push(course);
    byLecturer.set(name, entry);
  }

  const lecturers = [...byLecturer.values()].sort((a, b) =>
    a.name.localeCompare(b.name)
  );
  const withContact = lecturers.filter((l) => contactTarget(l.contact).href);
  const missing = lecturers.length - withContact.length;

  return (
    <div className="space-y-9">
      <header>
        <h2 className="text-[34px] font-semibold leading-[1.05] tracking-[-0.03em] sm:text-[44px]">
          Kontak dosen
        </h2>
        <p className="mt-3 max-w-[62ch] text-[15px] leading-relaxed text-ink-muted">
          {lecturers.length === 0 ? (
            <>Belum ada mata kuliah pada {activeSemester?.name ?? "semester aktif"}.</>
          ) : (
            <>
              {lecturers.length} dosen pada{" "}
              {activeSemester?.name ?? "semester aktif"}
              {missing > 0
                ? `, ${missing} di antaranya belum punya kontak yang diisi pengurus`
                : ", semuanya sudah punya kontak"}
              .
            </>
          )}
        </p>
        {isDemo && (
          <p className="mt-2 text-xs text-ink-muted">
            Mode preview: yang tampil adalah data contoh.
          </p>
        )}
      </header>

      {lecturers.length === 0 ? (
        <div className="rounded-xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm font-medium">Belum ada dosen pada semester ini</p>
          <p className="mt-1 text-xs text-ink-muted">
            Data dosen terisi saat Komting menambah mata kuliah di panel pengurus.
          </p>
        </div>
      ) : (
        <ul className="space-y-2">
          {lecturers.map((lecturer) => {
            const contact = contactTarget(lecturer.contact);
            const Icon =
              contact.kind === "phone" ? MessageCircle : Mail;

            return (
              <li
                key={lecturer.name}
                className="flex flex-col gap-3 rounded-xl bg-surface p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted-bg text-xs font-semibold text-ink-muted">
                    {lecturer.name === "Dosen belum diisi" ? (
                      <User className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      getInitials(lecturer.name)
                    )}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold leading-snug">
                      {lecturer.name}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {lecturer.courses
                        .map((c) => c.name)
                        .join(" · ")}
                    </p>
                  </div>
                </div>

                <div className="shrink-0 pl-13 sm:pl-0">
                  {contact.href ? (
                    <a
                      href={contact.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-10 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium hover:bg-brand-soft hover:text-brand-ink"
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      {contact.label}
                    </a>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      {lecturer.contact
                        ? lecturer.contact
                        : "Kontak belum diisi"}
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-xs text-ink-muted">
        Kontak diperbarui pengurus lewat{" "}
        <Link href="/admin/matkul" className="font-medium text-brand-ink hover:underline">
          panel Mata Kuliah
        </Link>
        . Kalau ada nomor atau email yang salah, kabari Komting.
      </p>
    </div>
  );
}
