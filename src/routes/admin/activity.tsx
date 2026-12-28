import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { WatchPanel } from "@/components/pages/admin/watch-panel";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminActivity() {
  return (
    <AdminPage>{(stats) => <WatchPanel watch={stats().watch} />}</AdminPage>
  );
}
