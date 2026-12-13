import { ScheduleView } from "@/components/public/ScheduleView";
import { getClassData } from "@/lib/data";

export default async function JadwalPage({
  searchParams,
}: {
  searchParams: Promise<{ semester?: string }>;
}) {
  const params = await searchParams;
  const data = await getClassData(params.semester);

  return (
    <ScheduleView
      semesters={data.semesters}
      activeSemesterId={data.activeSemester?.id}
      schedules={data.schedules}
      courses={data.courses}
    />
  );
}
