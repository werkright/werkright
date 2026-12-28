import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { UsersPanel } from "@/components/pages/admin/users-panel";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminUsers() {
  return <AdminPage>{(stats) => <UsersPanel stats={stats()} />}</AdminPage>;
}
