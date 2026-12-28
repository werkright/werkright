import type { RouteDefinition } from "@solidjs/router";
import { AdminPage } from "@/components/pages/admin/admin-page";
import { JobsPanel } from "@/components/pages/admin/jobs-panel";
import { getAdminStats } from "@/lib/api/queries";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

export default function AdminJobs() {
  return <AdminPage>{(stats) => <JobsPanel stats={stats()} />}</AdminPage>;
}
