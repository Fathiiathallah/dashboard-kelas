import { GroupsView } from "@/components/public/GroupsView";
import { getClassData } from "@/lib/data";

export default async function KelompokPage() {
  const data = await getClassData();

  return <GroupsView groups={data.groups} courses={data.courses} />;
}
