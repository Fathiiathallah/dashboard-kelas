// Jalankan file SQL ke Supabase lewat Management API.
// Pakai: SUPABASE_ACCESS_TOKEN=sbp_... node scripts/apply-sql.mjs supabase/schema.sql
import { readFileSync } from "node:fs";

const token = process.env.SUPABASE_ACCESS_TOKEN;
const ref = process.env.SUPABASE_PROJECT_REF ?? "wozrzmefftqceezdhmxb";
const file = process.argv[2];

if (!token) {
  console.error("SUPABASE_ACCESS_TOKEN belum diisi.");
  process.exit(1);
}
if (!file) {
  console.error("Sebutkan file SQL: node scripts/apply-sql.mjs supabase/schema.sql");
  process.exit(1);
}

const query = readFileSync(file, "utf8");

const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({ query }),
});

const body = await res.text();
console.log(`HTTP ${res.status}`);
console.log(body.slice(0, 2000));
process.exit(res.ok ? 0 : 1);
