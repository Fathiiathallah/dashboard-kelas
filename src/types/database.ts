export type UserRole = "komting" | "pj_matkul";

export type ScheduleStatus = "normal" | "online" | "moved" | "cancelled";

export type AssignmentType = "tugas" | "praktikum" | "kuis" | "proyek" | "ujian";

export type AnnouncementPriority = "normal" | "urgent";

export type LinkCategory = "akademik" | "komunikasi" | "materi" | "lainnya";

export interface Semester {
  id: string;
  name: string;
  is_active: boolean;
  created_at: string;
}

export interface Profile {
  id: string;
  name: string;
  role: UserRole;
  created_at: string;
}

export interface Course {
  id: string;
  semester_id: string;
  code: string | null;
  name: string;
  credits: number;
  lecturer_name: string | null;
  lecturer_contact: string | null;
  pj_user_id: string | null;
  pj_name: string | null;
  drive_url: string | null;
  lms_url: string | null;
  created_at: string;
}

export interface Schedule {
  id: string;
  course_id: string;
  day_of_week: number; // 1 = Senin .. 6 = Sabtu
  start_time: string; // HH:MM:SS
  end_time: string; // HH:MM:SS
  room: string | null;
  meeting_url: string | null;
  status: ScheduleStatus;
  status_note: string | null;
  status_date: string | null; // YYYY-MM-DD
  created_at: string;
}

export interface Assignment {
  id: string;
  course_id: string;
  title: string;
  type: AssignmentType;
  description: string | null;
  due_at: string;
  submission_url: string | null;
  created_by: string | null;
  created_at: string;
}

export interface Announcement {
  id: string;
  semester_id: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  is_pinned: boolean;
  expires_at: string | null;
  created_by: string | null;
  created_at: string;
}

export interface CourseGroup {
  id: string;
  course_id: string;
  group_name: string;
  topic: string | null;
  created_at: string;
}

export interface GroupMember {
  id: string;
  group_id: string;
  student_name: string;
  student_nim: string | null;
}

export interface ImportantLink {
  id: string;
  semester_id: string | null;
  label: string;
  url: string;
  category: LinkCategory;
  sort_order: number;
}

export interface ScheduleWithCourse extends Schedule {
  course: Course;
}

export interface AssignmentWithCourse extends Assignment {
  course: Course;
}

export interface GroupWithMembers extends CourseGroup {
  members: GroupMember[];
  course: Course;
}
