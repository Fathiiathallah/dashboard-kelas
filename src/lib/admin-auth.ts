import { cache } from "react";
import { headers } from "next/headers";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export interface AdminContext {
  configured: boolean;
  user: { id: string; email?: string } | null;
  profile: Profile | null;
}

/**
 * Konteks pengurus untuk satu request.
 *
 * Identitas datang dari middleware (`x-user-id`), jadi tidak ada panggilan
 * `auth.getUser()` kedua di sini. `cache()` membuat layout dan page berbagi
 * satu hasil, bukan dua kali query.
 * RLS tetap jadi pengaman: profil hanya terbaca kalau sesi cookie-nya sah.
 */
export const getAdminContext = cache(async (): Promise<AdminContext> => {
  if (!isSupabaseConfigured()) {
    return { configured: false, user: null, profile: null };
  }

  const requestHeaders = await headers();
  const userId = requestHeaders.get("x-user-id");
  const email = requestHeaders.get("x-user-email") ?? undefined;

  const supabase = await createClient();

  // Fallback: kalau middleware tidak jalan (mis. dipanggil dari skrip/test),
  // tetap verifikasi sesi langsung ke Supabase.
  let id = userId;
  if (!id) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { configured: true, user: null, profile: null };
    id = user.id;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return {
    configured: true,
    user: { id, email },
    profile: profile ?? null,
  };
});
