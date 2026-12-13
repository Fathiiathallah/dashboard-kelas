import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export interface AdminContext {
  configured: boolean;
  user: { id: string; email?: string } | null;
  profile: Profile | null;
}

export async function getAdminContext(): Promise<AdminContext> {
  if (!isSupabaseConfigured()) {
    return { configured: false, user: null, profile: null };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { configured: true, user: null, profile: null };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    configured: true,
    user: { id: user.id, email: user.email },
    profile: profile ?? null,
  };
}
