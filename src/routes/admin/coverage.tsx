import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { CoveragePanel } from "@/components/pages/admin/coverage-panel";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminCoverage() {
  return (
    <AdminPage>
      {(stats) => <CoveragePanel rows={stats().coverage} />}
    </AdminPage>
  );
}
