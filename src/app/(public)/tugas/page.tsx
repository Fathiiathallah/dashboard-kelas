import { AssignmentsView } from "@/components/public/AssignmentsView";
import { getClassData } from "@/lib/data";

export default async function TugasPage() {
  const data = await getClassData();

  return (
    <AssignmentsView assignments={data.assignments} courses={data.courses} />
  );
}
