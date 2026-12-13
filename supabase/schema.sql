-- ==========================================
-- SKEMA DATABASE DASHBOARD KELAS KULIAH
-- Jalankan di Supabase SQL Editor
-- ==========================================

-- 1. TABEL SEMESTER
create table if not exists public.semesters (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_active boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. TABEL PROFIL PENGURUS (Komting & PJ Matkul)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null,
  role text not null default 'pj_matkul' check (role in ('komting', 'pj_matkul')),
  created_at timestamptz not null default now()
);

-- 3. TABEL MATA KULIAH
create table if not exists public.courses (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters(id) on delete cascade,
  code text,
  name text not null,
  credits int not null default 2,
  lecturer_name text,
  lecturer_contact text,
  pj_user_id uuid references public.profiles(id) on delete set null,
  pj_name text,
  drive_url text,
  lms_url text,
  created_at timestamptz not null default now()
);

-- 4. TABEL JADWAL MINGGUAN & STATUS HARIAN
create table if not exists public.schedules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  day_of_week smallint not null check (day_of_week between 1 and 6), -- 1=Senin .. 6=Sabtu
  start_time time not null,
  end_time time not null,
  room text,
  meeting_url text,
  status text not null default 'normal' check (status in ('normal', 'online', 'moved', 'cancelled')),
  status_note text,
  status_date date,
  created_at timestamptz not null default now()
);

-- 5. TABEL TUGAS, PRAKTIKUM, KUIS, PROYEK & UJIAN
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  type text not null default 'tugas' check (type in ('tugas', 'praktikum', 'kuis', 'proyek', 'ujian')),
  description text,
  due_at timestamptz not null,
  submission_url text,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 6. TABEL PENGUMUMAN KELAS
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid not null references public.semesters(id) on delete cascade,
  title text not null,
  content text not null,
  priority text not null default 'normal' check (priority in ('normal', 'urgent')),
  is_pinned boolean not null default false,
  expires_at timestamptz,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. TABEL KELOMPOK & ANGGOTA
create table if not exists public.course_groups (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  group_name text not null,
  topic text,
  created_at timestamptz not null default now()
);

create table if not exists public.group_members (
  id uuid primary key default gen_random_uuid(),
  group_id uuid not null references public.course_groups(id) on delete cascade,
  student_name text not null,
  student_nim text
);

-- 8. TABEL LINK PENTING
create table if not exists public.important_links (
  id uuid primary key default gen_random_uuid(),
  semester_id uuid references public.semesters(id) on delete cascade,
  label text not null,
  url text not null,
  category text not null default 'akademik' check (category in ('akademik', 'komunikasi', 'materi', 'lainnya')),
  sort_order int not null default 0
);

-- ==========================================
-- INDEX PERFORMA
-- ==========================================
create index if not exists idx_courses_semester on public.courses(semester_id);
create index if not exists idx_schedules_course on public.schedules(course_id);
create index if not exists idx_assignments_course_due on public.assignments(course_id, due_at);
create index if not exists idx_announcements_semester on public.announcements(semester_id, is_pinned);
create index if not exists idx_groups_course on public.course_groups(course_id);
create index if not exists idx_members_group on public.group_members(group_id);

-- ==========================================
-- HELPER FUNCTIONS & ROW LEVEL SECURITY (RLS)
-- ==========================================
-- Skrip ini aman dijalankan ulang: policy lama dihapus dulu supaya
-- `create policy` tidak gagal dengan "policy already exists".
do $$
declare r record;
begin
  for r in
    select policyname, tablename
    from pg_policies
    where schemaname = 'public'
      and tablename in (
        'semesters','profiles','courses','schedules','assignments',
        'announcements','course_groups','group_members','important_links'
      )
  loop
    execute format('drop policy if exists %I on public.%I', r.policyname, r.tablename);
  end loop;
end $$;

create or replace function public.is_komting()
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'komting'
  );
$$;

create or replace function public.is_course_pj(target_course_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.courses
    where id = target_course_id and pj_user_id = auth.uid()
  );
$$;

alter table public.semesters enable row level security;
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.schedules enable row level security;
alter table public.assignments enable row level security;
alter table public.announcements enable row level security;
alter table public.course_groups enable row level security;
alter table public.group_members enable row level security;
alter table public.important_links enable row level security;

-- Kebijakan BACA PUBLIK
create policy "Public read semesters" on public.semesters for select using (true);
create policy "Public read courses" on public.courses for select using (true);
create policy "Public read schedules" on public.schedules for select using (true);
create policy "Public read assignments" on public.assignments for select using (true);
create policy "Public read announcements" on public.announcements for select using (true);
create policy "Public read groups" on public.course_groups for select using (true);
create policy "Public read group members" on public.group_members for select using (true);
create policy "Public read links" on public.important_links for select using (true);

create policy "Authenticated read profiles" on public.profiles
  for select to authenticated using (auth.uid() = id or public.is_komting());

-- Kebijakan TULIS KOMTING (penuh)
create policy "Komting all semesters" on public.semesters for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all profiles" on public.profiles for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all courses" on public.courses for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all schedules" on public.schedules for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all assignments" on public.assignments for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all announcements" on public.announcements for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all groups" on public.course_groups for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all group members" on public.group_members for all to authenticated using (public.is_komting()) with check (public.is_komting());
create policy "Komting all links" on public.important_links for all to authenticated using (public.is_komting()) with check (public.is_komting());

-- Kebijakan TULIS PJ MATKUL (terbatas pada matkul yang dipegangnya)
create policy "PJ update own course" on public.courses
  for update to authenticated using (pj_user_id = auth.uid()) with check (pj_user_id = auth.uid());

create policy "PJ update own schedule status" on public.schedules
  for update to authenticated using (public.is_course_pj(course_id)) with check (public.is_course_pj(course_id));

create policy "PJ manage own assignments" on public.assignments
  for all to authenticated using (public.is_course_pj(course_id)) with check (public.is_course_pj(course_id));

create policy "PJ manage own groups" on public.course_groups
  for all to authenticated using (public.is_course_pj(course_id)) with check (public.is_course_pj(course_id));

create policy "PJ manage own group members" on public.group_members
  for all to authenticated
  using (exists (select 1 from public.course_groups g where g.id = group_id and public.is_course_pj(g.course_id)))
  with check (exists (select 1 from public.course_groups g where g.id = group_id and public.is_course_pj(g.course_id)));

create policy "PJ create and edit own announcements" on public.announcements
  for all to authenticated using (created_by = auth.uid()) with check (created_by = auth.uid());
