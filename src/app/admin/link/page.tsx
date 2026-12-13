import { LinkManager } from "@/components/admin/LinkManager";
import { getAdminContext } from "@/lib/admin-auth";
import { getFreshClassData } from "@/lib/data";

export default async function AdminLinkPage() {
  const [ctx, data] = await Promise.all([getAdminContext(), getFreshClassData()]);

  if (ctx.profile?.role !== "komting") {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 text-sm text-ink-muted">
        Halaman ini khusus untuk <strong>Komting</strong>.
      </div>
    );
  }

  return (
    <LinkManager
      links={data.links}
      semesterId={data.activeSemester?.id ?? null}
    />
  );
}
