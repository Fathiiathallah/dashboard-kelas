import Link from "next/link";
import {
  ArrowUpRight,
  FolderOpen,
  GraduationCap,
  Link2,
  MessageSquare,
} from "lucide-react";
import { getClassData } from "@/lib/data";

function getLinkIcon(category: string) {
  switch (category) {
    case "akademik":
      return GraduationCap;
    case "materi":
      return FolderOpen;
    case "komunikasi":
      return MessageSquare;
    default:
      return Link2;
  }
}

export default async function MateriPage() {
  const { courses, links } = await getClassData();

  return (
    <div className="space-y-9">
      {/* Link Umum Kelas */}
      {links.length > 0 && (
        <section aria-labelledby="judul-tautan">
          <div className="flex items-baseline justify-between gap-3">
            <h2
              id="judul-tautan"
              className="text-[15px] font-semibold tracking-tight"
            >
              Tautan portal dan komunikasi
            </h2>
            <Link
              href="/kontak"
              className="shrink-0 py-1 text-xs font-medium text-brand-ink hover:underline"
            >
              Kontak dosen
            </Link>
          </div>
          <ul className="mt-2 space-y-0.5">
            {links.map((link) => {
              const Icon = getLinkIcon(link.category);
              return (
                <li key={link.id}>
                  <a
                    href={link.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex min-h-12 items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm hover:bg-muted-bg/60 hover:text-brand-ink"
                  >
                    <span className="flex min-w-0 items-center gap-2.5">
                      <Icon
                        className="h-4 w-4 shrink-0 text-ink-muted"
                        aria-hidden="true"
                      />
                      <span className="truncate font-medium">{link.label}</span>
                    </span>
                    <span className="flex shrink-0 items-center gap-1 text-xs capitalize text-ink-muted">
                      {link.category}
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {/* Materi Per Mata Kuliah */}
      <section aria-labelledby="judul-materi">
        <div className="flex items-baseline justify-between gap-3">
          <h2
            id="judul-materi"
            className="text-[15px] font-semibold tracking-tight"
          >
            Materi per mata kuliah
          </h2>
          <span className="text-xs text-ink-muted">
            {courses.length} mata kuliah
          </span>
        </div>

        {courses.length === 0 ? (
          <div className="mt-3 rounded-xl border border-dashed border-line bg-surface p-8 text-center text-sm text-ink-muted">
            Belum ada mata kuliah pada semester ini.
          </div>
        ) : (
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {courses.map((course) => (
              <div
                key={course.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-line bg-surface p-4"
              >
                <div>
                  <div className="flex items-baseline justify-between text-xs text-ink-muted">
                    <span className="font-mono font-medium">
                      {course.code ?? "MATKUL"}
                    </span>
                    <span className="tabular-nums">{course.credits} SKS</span>
                  </div>
                  <h3 className="mt-1 text-sm font-semibold">{course.name}</h3>
                  <p className="mt-1 text-xs text-ink-muted">
                    {course.lecturer_name ?? "Dosen belum diisi"}
                    {course.pj_name ? ` · PJ ${course.pj_name}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {course.drive_url ? (
                    <a
                      href={course.drive_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-brand px-3 text-xs font-semibold text-white hover:bg-brand-hover"
                    >
                      <FolderOpen
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Folder materi
                    </a>
                  ) : (
                    <span className="text-xs text-ink-muted">
                      Folder materi belum diisi
                    </span>
                  )}

                  {course.lms_url && (
                    <a
                      href={course.lms_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-line px-3 text-xs font-medium hover:bg-muted-bg"
                    >
                      <ArrowUpRight
                        className="h-3.5 w-3.5"
                        aria-hidden="true"
                      />
                      Buka LMS
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
