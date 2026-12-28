import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { SourcesTable } from "@/components/pages/admin/sources-table";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminSources() {
  return (
    <AdminPage>
      {(stats) => <SourcesTable sources={stats().sources} />}
    </AdminPage>
  );
}
