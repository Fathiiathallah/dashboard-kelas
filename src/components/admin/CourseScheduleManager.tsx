"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { DAY_NAMES, formatTimeShort } from "@/lib/utils";
import type { Course, Profile, ScheduleWithCourse, Semester } from "@/types/database";

export function CourseScheduleManager({
  semesters,
  activeSemester,
  courses,
  schedules,
  profiles,
}: {
  semesters: Semester[];
  activeSemester: Semester | null;
  courses: Course[];
  schedules: ScheduleWithCourse[];
  profiles: Profile[];
}) {
  const router = useRouter();
  const [semesterName, setSemesterName] = useState("");

  const [code, setCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [credits, setCredits] = useState(3);
  const [lecturer, setLecturer] = useState("");
  const [pjUserId, setPjUserId] = useState("");
  const [pjName, setPjName] = useState("");
  const [driveUrl, setDriveUrl] = useState("");
  const [lecturerContact, setLecturerContact] = useState("");

  const [schCourseId, setSchCourseId] = useState(courses[0]?.id ?? "");
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:30");
  const [room, setRoom] = useState("");

  const handleAddSemester = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!semesterName) return;
    const supabase = createClient();
    await supabase
      .from("semesters")
      .insert({ name: semesterName, is_active: semesters.length === 0 });
    setSemesterName("");
    router.refresh();
  };

  const handleActivateSemester = async (id: string) => {
    const supabase = createClient();
    await supabase.from("semesters").update({ is_active: false }).neq("id", id);
    await supabase.from("semesters").update({ is_active: true }).eq("id", id);
    router.refresh();
  };

  const handleAddCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSemester || !courseName) return;

    const matchedProfile = profiles.find((p) => p.id === pjUserId);
    const supabase = createClient();
    await supabase.from("courses").insert({
      semester_id: activeSemester.id,
      code: code || null,
      name: courseName,
      credits,
      lecturer_name: lecturer || null,
      lecturer_contact: lecturerContact || null,
      pj_user_id: pjUserId || null,
      pj_name: pjName || matchedProfile?.name || null,
      drive_url: driveUrl || null,
    });

    setCode("");
    setCourseName("");
    setLecturer("");
    setLecturerContact("");
    setPjUserId("");
    setPjName("");
    setDriveUrl("");
    router.refresh();
  };

  const handleDeleteCourse = async (id: string) => {
    const supabase = createClient();
    await supabase.from("courses").delete().eq("id", id);
    router.refresh();
  };

  const handleSaveContact = async (id: string, value: string) => {
    const supabase = createClient();
    await supabase
      .from("courses")
      .update({ lecturer_contact: value.trim() || null })
      .eq("id", id);
    router.refresh();
  };

  const handleAddSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!schCourseId) return;
    const supabase = createClient();
    await supabase.from("schedules").insert({
      course_id: schCourseId,
      day_of_week: dayOfWeek,
      start_time: startTime,
      end_time: endTime,
      room: room || null,
    });
    setRoom("");
    router.refresh();
  };

  const handleDeleteSchedule = async (id: string) => {
    const supabase = createClient();
    await supabase.from("schedules").delete().eq("id", id);
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Kelola Semester, Matkul & Jadwal
        </h1>
        <p className="text-sm text-ink-muted">
          Menu khusus Komting untuk mengatur semester aktif, mata kuliah, PJ Matkul, dan jadwal mingguan.
        </p>
      </div>

      {/* Semester */}
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-4">
        <h2 className="font-bold text-base">1. Semester</h2>
        <form onSubmit={handleAddSemester} className="flex gap-2">
          <input
            type="text"
            required
            value={semesterName}
            onChange={(e) => setSemesterName(e.target.value)}
            placeholder="Contoh: Semester 4 - Genap 2026/2027"
            className="flex-1 rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah
          </button>
        </form>

        <div className="flex flex-wrap gap-2">
          {semesters.map((sem) => (
            <button
              key={sem.id}
              type="button"
              onClick={() => handleActivateSemester(sem.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium cursor-pointer ${
                sem.is_active
                  ? "border-brand bg-brand-soft text-brand-ink"
                  : "border-line text-ink-muted hover:text-ink"
              }`}
            >
              {sem.is_active && <Check className="h-3.5 w-3.5" />}
              {sem.name}
            </button>
          ))}
        </div>
      </section>

      {/* Mata Kuliah */}
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-4">
        <h2 className="font-bold text-base">
          2. Mata Kuliah ({activeSemester?.name ?? "Belum ada semester"})
        </h2>

        <form onSubmit={handleAddCourse} className="grid gap-3 sm:grid-cols-3">
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Kode (misal IF2101)"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="text"
            required
            value={courseName}
            onChange={(e) => setCourseName(e.target.value)}
            placeholder="Nama Mata Kuliah"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="number"
            min={1}
            max={8}
            value={credits}
            onChange={(e) => setCredits(Number(e.target.value))}
            placeholder="SKS"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={lecturer}
            onChange={(e) => setLecturer(e.target.value)}
            placeholder="Nama Dosen"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm sm:col-span-2"
          />
          <input
            type="text"
            value={lecturerContact}
            onChange={(e) => setLecturerContact(e.target.value)}
            placeholder="Kontak dosen (email atau WA)"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm sm:col-span-2"
          />
          <select
            value={pjUserId}
            onChange={(e) => setPjUserId(e.target.value)}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          >
            <option value="">Akun PJ (opsional)</option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.role})
              </option>
            ))}
          </select>
          <input
            type="text"
            value={pjName}
            onChange={(e) => setPjName(e.target.value)}
            placeholder="Nama PJ Tampil"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="url"
            value={driveUrl}
            onChange={(e) => setDriveUrl(e.target.value)}
            placeholder="Link Drive Materi"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={!activeSemester}
              className="inline-flex items-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Tambah Mata Kuliah
            </button>
          </div>
        </form>

        <div className="divide-y divide-line border-t border-line">
          {courses.map((c) => (
            <div
              key={c.id}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <div>
                <p className="font-semibold">
                  {c.code ? `${c.code} · ` : ""}
                  {c.name} ({c.credits} SKS)
                </p>
                <p className="text-xs text-ink-muted">
                  Dosen: {c.lecturer_name ?? "-"} • PJ: {c.pj_name ?? "-"}
                </p>
                <input
                  type="text"
                  defaultValue={c.lecturer_contact ?? ""}
                  onBlur={(e) => handleSaveContact(c.id, e.target.value)}
                  placeholder="Kontak dosen (email atau WA)"
                  aria-label={`Kontak dosen ${c.name}`}
                  className="mt-1.5 w-full max-w-72 rounded-lg border border-line bg-canvas px-2.5 py-1.5 text-xs"
                />
              </div>
              <button
                type="button"
                onClick={() => handleDeleteCourse(c.id)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* Jadwal Mingguan */}
      <section className="rounded-2xl border border-line bg-surface p-5 space-y-4">
        <h2 className="font-bold text-base">3. Jadwal Mingguan</h2>

        <form onSubmit={handleAddSchedule} className="grid gap-3 sm:grid-cols-5">
          <select
            required
            value={schCourseId}
            onChange={(e) => setSchCourseId(e.target.value)}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm sm:col-span-2"
          >
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            value={dayOfWeek}
            onChange={(e) => setDayOfWeek(Number(e.target.value))}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          >
            {[1, 2, 3, 4, 5, 6].map((d) => (
              <option key={d} value={d}>
                {DAY_NAMES[d]}
              </option>
            ))}
          </select>
          <input
            type="time"
            required
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="time"
            required
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm"
          />
          <input
            type="text"
            value={room}
            onChange={(e) => setRoom(e.target.value)}
            placeholder="Ruangan (misal Lab 2)"
            className="rounded-xl border border-line bg-canvas px-3 py-2 text-sm sm:col-span-3"
          />
          <button
            type="submit"
            disabled={courses.length === 0}
            className="inline-flex items-center justify-center gap-1 rounded-xl bg-brand px-4 py-2 text-xs font-semibold text-white hover:bg-brand-hover disabled:opacity-50 sm:col-span-2 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Tambah Jadwal
          </button>
        </form>

        <div className="divide-y divide-line border-t border-line">
          {schedules.map((s) => (
            <div
              key={s.id}
              className="flex items-center justify-between py-2.5 text-sm"
            >
              <div>
                <p className="font-semibold">{s.course.name}</p>
                <p className="text-xs text-ink-muted">
                  {DAY_NAMES[s.day_of_week]} • {formatTimeShort(s.start_time)}–
                  {formatTimeShort(s.end_time)} • {s.room ?? "-"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleDeleteSchedule(s.id)}
                className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
