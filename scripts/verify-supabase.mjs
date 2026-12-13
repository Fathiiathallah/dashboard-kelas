// Cek koneksi Supabase dari sisi aplikasi (anon key, kena RLS seperti browser).
// Pakai: node scripts/verify-supabase.mjs
import { readFileSync } from "node:fs";

function loadEnv() {
  try {
    const raw = readFileSync(new URL("../.env.local", import.meta.url), "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
      if (m) process.env[m[1]] ??= m[2].replace(/^["']|["']$/g, "");
    }
  } catch {
    console.log("Tidak ada .env.local. Salin dari .env.example dulu.");
    process.exit(1);
  }
}

loadEnv();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !key || url.includes("your-project-id")) {
  console.log("Kredensial belum diisi di .env.local (masih placeholder).");
  process.exit(1);
}

const tables = [
  "semesters",
  "courses",
  "schedules",
  "assignments",
  "announcements",
  "course_groups",
  "group_members",
  "important_links",
  "profiles",
];

let failed = false;

for (const table of tables) {
  const res = await fetch(`${url}/rest/v1/${table}?select=*`, {
    headers: { apikey: key, Authorization: `Bearer ${key}`, Prefer: "count=exact" },
  });
  const body = await res.text();
  if (!res.ok) {
    failed = true;
    console.log(`FAIL ${table.padEnd(16)} ${res.status} ${body.slice(0, 120)}`);
    continue;
  }
  const rows = JSON.parse(body);
  console.log(`ok   ${table.padEnd(16)} ${rows.length} baris`);
}

if (failed) {
  console.log(
    "\nAda tabel yang gagal dibaca. Biasanya schema.sql belum dijalankan, atau policy RLS belum aktif."
  );
  process.exit(1);
}

console.log("\nKoneksi Supabase sehat. Buka /admin/login untuk masuk sebagai pengurus.");
