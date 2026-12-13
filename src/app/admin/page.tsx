import { QuickScheduleManager } from "@/components/admin/QuickScheduleManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";

export default async function AdminHomePage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);

  const isKomting = ctx.profile?.role === "komting";
  const manageableSchedules = isKomting
    ? data.schedules
    : data.schedules.filter((s) => s.course.pj_user_id === ctx.user?.id);

  return <QuickScheduleManager schedules={manageableSchedules} />;
}
