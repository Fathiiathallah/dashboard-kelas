import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  MOCK_ANNOUNCEMENTS,
  MOCK_ASSIGNMENTS,
  MOCK_COURSES,
  MOCK_GROUPS,
  MOCK_LINKS,
  MOCK_SCHEDULES,
  MOCK_SEMESTERS,
} from "./mock-data";
import type {
  Announcement,
  Assignment,
  AssignmentWithCourse,
  Course,
  CourseGroup,
  GroupMember,
  GroupWithMembers,
  ImportantLink,
  Schedule,
  ScheduleWithCourse,
  Semester,
} from "@/types/database";

export interface DashboardPayload {
  isDemo: boolean;
  /** Pesan singkat kalau Supabase menolak query (RLS, koneksi, dsb). */
  error: string | null;
  semesters: Semester[];
  activeSemester: Semester | null;
  courses: Course[];
  schedules: ScheduleWithCourse[];
  assignments: AssignmentWithCourse[];
  announcements: Announcement[];
  groups: GroupWithMembers[];
  links: ImportantLink[];
}

type NestedGroup = CourseGroup & { members?: GroupMember[] };
type NestedCourse = Course & {
  schedules?: Schedule[];
  assignments?: Assignment[];
  course_groups?: NestedGroup[];
};
type SemesterRow = Semester & { courses?: NestedCourse[] };

// Client tanpa cookie: semua query di sini publik (RLS select-only),
// jadi aman di-cache lintas request tanpa membocorkan data pribadi.
function publicClient() {
  return createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

function demoPayload(selectedSemesterId?: string): DashboardPayload {
  const activeSemester =
    MOCK_SEMESTERS.find((s) => s.id === selectedSemesterId) ??
    MOCK_SEMESTERS.find((s) => s.is_active) ??
    MOCK_SEMESTERS[0] ??
    null;

  const semId = activeSemester?.id;
  const courses = semId
    ? MOCK_COURSES.filter((c) => c.semester_id === semId)
    : MOCK_COURSES;
  const courseIds = new Set(courses.map((c) => c.id));

  return {
    isDemo: true,
    error: null,
    semesters: MOCK_SEMESTERS,
    activeSemester,
    courses,
    schedules: MOCK_SCHEDULES.filter((s) => courseIds.has(s.course_id)),
    assignments: MOCK_ASSIGNMENTS.filter((a) => courseIds.has(a.course_id)),
    announcements: MOCK_ANNOUNCEMENTS.filter(
      (a) => !semId || a.semester_id === semId
    ),
    groups: MOCK_GROUPS.filter((g) => courseIds.has(g.course_id)),
    links: MOCK_LINKS.filter((l) => !l.semester_id || l.semester_id === semId),
  };
}

async function loadClassData(
  selectedSemesterId?: string
): Promise<DashboardPayload> {
  if (!isSupabaseConfigured()) return demoPayload(selectedSemesterId);

  // Satu gelombang paralel: semester + kursus (dengan jadwal/tugas/kelompok
  // bersarang), pengumuman, dan tautan. Relasi bersarang menghemat 2 round-trip.
  const supabase = publicClient();
  const [semestersRes, announcementsRes, linksRes] = await Promise.all([
    supabase
      .from("semesters")
      .select(
        "*, courses(*, schedules(*), assignments(*), course_groups(*, members:group_members(*)))"
      )
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("announcements")
      .select("*")
      .order("is_pinned", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("important_links").select("*").order("sort_order"),
  ]);

  const semesters = (semestersRes.data ?? []) as SemesterRow[];
  const activeSemester =
    semesters.find((s) => s.id === selectedSemesterId) ??
    semesters.find((s) => s.is_active) ??
    semesters[0] ??
    null;

  if (!activeSemester) {
    return {
      isDemo: false,
      error: semestersRes.error?.message ?? null,
      semesters: [],
      activeSemester: null,
      courses: [],
      schedules: [],
      assignments: [],
      announcements: [],
      groups: [],
      links: [],
    };
  }

  const nestedCourses = activeSemester.courses ?? [];
  const semId = activeSemester.id;

  const plainCourses: Course[] = nestedCourses.map((course) => {
    const { schedules, assignments, course_groups, ...rest } = course;
    void schedules;
    void assignments;
    void course_groups;
    return rest;
  });

  const schedules: ScheduleWithCourse[] = nestedCourses
    .flatMap((course) =>
      (course.schedules ?? []).map((s) => ({
        ...s,
        course: plainCourses.find((c) => c.id === course.id)!,
      }))
    )
    .sort(
      (a, b) =>
        a.day_of_week - b.day_of_week ||
        a.start_time.localeCompare(b.start_time)
    );

  const assignments: AssignmentWithCourse[] = nestedCourses
    .flatMap((course) =>
      (course.assignments ?? []).map((a) => ({
        ...a,
        course: plainCourses.find((c) => c.id === course.id)!,
      }))
    )
    .sort((a, b) => a.due_at.localeCompare(b.due_at));

  const groups: GroupWithMembers[] = nestedCourses
    .flatMap((course) =>
      (course.course_groups ?? []).map((group) => {
        const { members, ...rest } = group;
        return {
          ...rest,
          members: members ?? [],
          course: plainCourses.find((c) => c.id === course.id)!,
        };
      })
    )
    .sort((a, b) => a.group_name.localeCompare(b.group_name));

  const plainSemesters: Semester[] = semesters.map((semester) => {
    const { courses, ...rest } = semester;
    void courses;
    return rest;
  });

  const { courses: activeCourses, ...activeRest } = activeSemester;
  void activeCourses;

  return {
    isDemo: false,
    error:
      semestersRes.error?.message ??
      announcementsRes.error?.message ??
      linksRes.error?.message ??
      null,
    semesters: plainSemesters,
    activeSemester: activeRest,
    courses: plainCourses,
    schedules,
    assignments,
    groups,
    announcements: ((announcementsRes.data ?? []) as Announcement[]).filter(
      (a) => a.semester_id === semId
    ),
    links: ((linksRes.data ?? []) as ImportantLink[]).filter(
      (l) => !l.semester_id || l.semester_id === semId
    ),
  };
}

/**
 * Data untuk halaman publik: di-cache 15 detik lintas request,
 * jadi pindah-pindah halaman tidak menyentuh database lagi.
 */
const cachedLoadClassData = unstable_cache(
  async (semId?: string) => loadClassData(semId),
  ["class-data"],
  { revalidate: 15, tags: ["class-data"] }
);

export const getClassData = cache(async function getClassData(
  selectedSemesterId?: string
): Promise<DashboardPayload> {
  if (!isSupabaseConfigured()) return demoPayload(selectedSemesterId);
  return cachedLoadClassData(selectedSemesterId);
});

/** Tanpa cache, untuk panel pengurus: setelah komting menyimpan, data langsung segar. */
export async function getFreshClassData(
  selectedSemesterId?: string
): Promise<DashboardPayload> {
  return loadClassData(selectedSemesterId);
}
