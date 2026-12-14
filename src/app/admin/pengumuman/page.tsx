import { AnnouncementManager } from "@/components/admin/AnnouncementManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";

export default async function AdminPengumumanPage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);

  return (
    <AnnouncementManager
      announcements={data.announcements}
      semesterId={data.activeSemester?.id ?? ""}
      semesterName={data.activeSemester?.name ?? null}
      userId={ctx.user?.id ?? ""}
    />
  );
}
