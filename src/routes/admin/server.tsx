import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { ServerPanel } from "@/components/pages/admin/server-panel";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminServerPage() {
  return (
    <AdminPage>{(stats) => <ServerPanel server={stats().server} />}</AdminPage>
  );
}
