# Dashboard Kelas Kuliah

Portal informasi kelas kuliah berbasis **Next.js (App Router)**, **Tailwind CSS v4**, dan **Supabase**.

**Live:** https://dashboard-kelas-eight.vercel.app

## Fitur Utama
- **Beranda (`/`)**: Pengumuman disematkan, jadwal kuliah hari ini (dengan status *Normal / Online / Pindah Ruang / Kosong* otomatis per tanggal), tugas terdekat, dan akses cepat.
- **Jadwal (`/jadwal`)**: Jadwal mingguan Senin–Sabtu, filter semester, dan detail dosen/PJ/materi per mata kuliah.
- **Tugas (`/tugas`)**: Filter per mata kuliah & jenis (`Tugas`, `Praktikum`, `Kuis`, `Proyek`, `Ujian`) + checklist progres pribadi di `localStorage`.
- **Kelompok (`/kelompok`)**: Daftar kelompok per mata kuliah + pencarian nama/NIM.
- **Materi (`/materi`)**: Kumpulan link Drive materi, LMS, dan tautan penting kelas.
- **Panel Pengurus (`/admin`)**: Login khusus Komting & PJ Matkul untuk kelola status kelas, tugas, pengumuman, kelompok, semester, dan link.

## Menjalankan Secara Lokal
Tanpa konfigurasi Supabase, aplikasi otomatis berjalan dalam **Mode Preview** menggunakan data contoh.

```bash
npm install
npm run dev      # http://localhost:3000
npm run check    # tsc --noEmit + eslint (jalankan sebelum push)
npm run build    # build produksi
```

## Struktur Proyek
```
src/
├─ app/
│  ├─ (public)/            # Shell mahasiswa: overview, jadwal, tugas, kelompok, materi
│  ├─ admin/               # Panel pengurus (Komting & PJ Matkul) + login Supabase
│  ├─ layout.tsx           # Font, metadata, skrip tema (anti-flash)
│  ├─ loading.tsx          # Skeleton di dalam shell publik
│  ├─ error.tsx            # Fallback error per segmen
│  └─ not-found.tsx        # 404 bertema
├─ components/
│  ├─ layout/              # AppShell, AdminShell, ThemeProvider
│  ├─ public/              # View jadwal, tugas, kelompok, materi
│  ├─ admin/               # Manager CRUD per entitas
│  ├─ dashboard/           # Overview
│  └─ ui/                  # Primitif (Badge)
├─ hooks/                  # useDoneTasks (progres tugas via localStorage)
├─ lib/                    # utils, data access, supabase client, auth admin
└─ types/                  # Tipe tabel database
```

Konvensi singkat:
- Warna & font hanya lewat token di `src/app/globals.css` (`--bg-*`, `--text-*`, `--brand-*`); jangan tulis hex langsung di komponen.
- Data kelas diambil lewat `getClassData()` (`src/lib/data.ts`). Kalau Supabase error, payload membawa `error` dan banner tampil di shell — bukan halaman kosong.
- Progres centang tugas disimpan per browser (`localStorage`), bukan di database.


## Menghubungkan ke Supabase

1. Buat project di [Supabase](https://supabase.com), region **Southeast Asia (Singapore)**.
2. SQL Editor, jalankan **`supabase/schema.sql`**, lalu **`supabase/seed.sql`**. Keduanya aman dijalankan ulang (policy di-drop dulu, seed dilewati bila semester sudah ada).
3. Project Settings → API, salin dua nilai ke `.env.local`:
   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://<ref>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```
   Selama masih placeholder `your-project-id`, aplikasi tetap berjalan di Mode Preview.
4. Authentication → Users → **Add user** (email + password). Salin UUID user itu, lalu di SQL Editor:
   ```sql
   insert into public.profiles (id, name, role)
   values ('<uuid-user>', 'Nama Kamu', 'komting')
   on conflict (id) do update set name = excluded.name, role = excluded.role;
   ```
   Tanpa baris ini login tetap berhasil tapi panel menampilkan "akun belum terdaftar".
5. Cek koneksi dari sisi aplikasi (anon key, kena RLS seperti browser):
   ```bash
   npm run verify:supabase
   ```
   Harus tercetak `ok` + jumlah baris tiap tabel. Kalau ada `FAIL`, schema/RLS belum jalan.
6. Restart `npm run dev`, buka `/admin/login`, masuk dengan akun tadi.

> Anon key boleh ada di browser (memang publik); yang menjaga data adalah policy RLS, bukan key. Jangan pernah menaruh `service_role` key di `.env.local` yang ikut ke client.

## Kustomisasi Tema Tailwind CSS
Edit variabel warna dan tema di `src/app/globals.css` (bagian `:root`, `.dark`, dan `@theme inline`) untuk mengganti warna identitas kelas secara global.
