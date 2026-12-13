import { CourseScheduleManager } from "@/components/admin/CourseScheduleManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import type { Profile } from "@/types/database";

export default async function AdminMatkulPage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);

  if (ctx.profile?.role !== "komting") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
        Halaman ini khusus untuk <strong>Komting</strong>.
      </div>
    );
  }

  let profiles: Profile[] = [];
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data: profilesData } = await supabase
      .from("profiles")
      .select("*")
      .order("name", { ascending: true });
    profiles = profilesData ?? [];
  }

  return (
    <CourseScheduleManager
      semesters={data.semesters}
      activeSemester={data.activeSemester}
      courses={data.courses}
      schedules={data.schedules}
      profiles={profiles}
    />
  );
}
