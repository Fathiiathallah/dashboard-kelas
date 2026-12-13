-- ==========================================
-- DATA CONTOH UNTUK DASHBOARD KELAS
-- Aman dijalankan berulang: kalau sudah ada semester, seed dilewati.
-- ==========================================

do $$
declare
  s_id uuid;
  c_web uuid;
  c_db uuid;
  c_net uuid;
  g_id uuid;
begin
  if exists (select 1 from public.semesters) then
    raise notice 'Data semester sudah ada, seed dilewati.';
    return;
  end if;

  insert into public.semesters (name, is_active)
  values ('Semester 3 - Ganjil 2026/2027', true)
  returning id into s_id;

  insert into public.important_links (semester_id, label, url, category, sort_order)
  values
    (null, 'SIAKAD Kampus', 'https://siakad.kampus.ac.id', 'akademik', 1),
    (null, 'LMS / E-Learning', 'https://lms.kampus.ac.id', 'akademik', 2),
    (null, 'Google Drive Materi Kelas', 'https://drive.google.com', 'materi', 3),
    (null, 'Grup Kelas', 'https://discord.com', 'komunikasi', 4);

  insert into public.courses
    (semester_id, code, name, credits, lecturer_name, lecturer_contact, pj_name, drive_url, lms_url)
  values
    (s_id, 'IF2101', 'Pemrograman Web Lanjut', 3, 'Dr. Rina Kusuma, M.Kom.', 'rina@kampus.ac.id', 'Fatihah Rizky', 'https://drive.google.com', 'https://lms.kampus.ac.id')
  returning id into c_web;

  insert into public.courses
    (semester_id, code, name, credits, lecturer_name, lecturer_contact, pj_name, drive_url, lms_url)
  values
    (s_id, 'IF2102', 'Sistem Basis Data', 3, 'Budi Santoso, M.T.', 'budi@kampus.ac.id', 'Muh. Kemal Pasha', 'https://drive.google.com', 'https://lms.kampus.ac.id')
  returning id into c_db;

  insert into public.courses
    (semester_id, code, name, credits, lecturer_name, lecturer_contact, pj_name, drive_url, lms_url)
  values
    (s_id, 'IF2103', 'Jaringan Komputer', 3, 'Siti Rahmawati, M.Kom.', 'siti@kampus.ac.id', 'Muhammad Fathi', 'https://drive.google.com', 'https://lms.kampus.ac.id')
  returning id into c_net;

  insert into public.schedules
    (course_id, day_of_week, start_time, end_time, room, meeting_url, status, status_note, status_date)
  values
    (c_web, 1, '08:00', '10:30', 'Lab Komputer 2', null, 'normal', null, null),
    (c_db, 3, '13:00', '15:30', 'Gedung B R.302', 'https://meet.google.com', 'online', 'Dosen sedang di luar kota, kuliah lewat Google Meet.', current_date),
    (c_net, 6, '09:00', '11:30', 'Gedung A R.101', null, 'normal', null, null);

  insert into public.assignments (course_id, title, type, description, due_at, submission_url)
  values
    (c_web, 'Implementasi REST API & Auth Next.js', 'praktikum', 'Upload repo GitHub dan screenshot endpoint.', now() + interval '1 day', 'https://lms.kampus.ac.id'),
    (c_db, 'Normalisasi Database & ERD Studi Kasus Kampus', 'tugas', 'Buat ERD dan normalisasi sampai 3NF.', now() + interval '3 days', 'https://lms.kampus.ac.id'),
    (c_net, 'Kuis Subnetting IPv4 & VLAN', 'kuis', 'Kuis dikerjakan di LMS, waktu 60 menit.', now() + interval '5 days', 'https://lms.kampus.ac.id');

  insert into public.announcements (semester_id, title, content, priority, is_pinned)
  values
    (s_id, 'Perubahan ruang & mode kuliah Basis Data', 'Kuliah Sistem Basis Data dialihkan ke Google Meet sesuai jam biasa. Link meeting ada di kartu jadwal.', 'urgent', true),
    (s_id, 'Rekap bank soal UTS tahun lalu sudah diupload', 'Cek tab Materi untuk akses folder Drive bank soal.', 'normal', false);

  insert into public.course_groups (course_id, group_name, topic)
  values (c_web, 'Kelompok 1', 'Portal pengumuman kelas')
  returning id into g_id;

  insert into public.group_members (group_id, student_name, student_nim)
  values
    (g_id, 'Muh. Kemal Pasha', '13020230001'),
    (g_id, 'Fatihah Rizky Ramadhani', '13020230002'),
    (g_id, 'Muhammad Fathi A.A', '13020230003');

  insert into public.course_groups (course_id, group_name, topic)
  values (c_db, 'Kelompok 2', 'Sistem inventaris perpustakaan');

  raise notice 'Seed selesai: 1 semester, 3 mata kuliah, 3 sesi, 3 tugas, 2 pengumuman, 2 kelompok.';
end $$;
