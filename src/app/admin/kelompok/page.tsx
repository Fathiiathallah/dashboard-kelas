import { GroupManager } from "@/components/admin/GroupManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";

export default async function AdminKelompokPage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);
  const isKomting = ctx.profile?.role === "komting";

  const courses = isKomting
    ? data.courses
    : data.courses.filter((c) => c.pj_user_id === ctx.user?.id);

  const courseIds = new Set(courses.map((c) => c.id));
  const groups = data.groups.filter((g) => courseIds.has(g.course_id));

  return <GroupManager groups={groups} courses={courses} />;
}
