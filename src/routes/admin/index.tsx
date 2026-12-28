import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { Overview } from "@/components/pages/admin/overview";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminOverview() {
  return <AdminPage>{(stats) => <Overview stats={stats()} />}</AdminPage>;
}
