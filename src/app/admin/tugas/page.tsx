import { AssignmentManager } from "@/components/admin/AssignmentManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";

export default async function AdminTugasPage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);
  const isKomting = ctx.profile?.role === "komting";

  const courses = isKomting
    ? data.courses
    : data.courses.filter((c) => c.pj_user_id === ctx.user?.id);

  const courseIds = new Set(courses.map((c) => c.id));
  const assignments = data.assignments.filter((a) => courseIds.has(a.course_id));

  return (
    <AssignmentManager
      assignments={assignments}
      courses={courses}
      userId={ctx.user?.id ?? ""}
    />
  );
}
