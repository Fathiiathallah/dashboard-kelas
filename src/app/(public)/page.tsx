import { DashboardOverview } from "@/components/dashboard/DashboardOverview";
import { getClassData } from "@/lib/data";

export default async function HomePage() {
  const data = await getClassData();

  return (
    <DashboardOverview
      activeSemester={data.activeSemester}
      courses={data.courses}
      schedules={data.schedules}
      assignments={data.assignments}
      announcements={data.announcements}
      links={data.links}
    />
  );
}
