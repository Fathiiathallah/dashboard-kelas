import { AppShell } from "@/components/layout/AppShell";
import { getClassData } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const data = await getClassData();

  return (
    <AppShell
      semesterName={data.activeSemester?.name}
      isDemo={data.isDemo}
      error={data.error}
    >
      {children}
    </AppShell>
  );
}
