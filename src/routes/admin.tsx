import { Meta } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { AppPage } from "@/components/layout/app/app-page";
import { Dashboard } from "@/components/pages/admin/dashboard";
import { getAdminStats } from "@/lib/api/queries";
import NotFound from "./[...404]";

export const route = {
  preload: () => void getAdminStats(),
} satisfies RouteDefinition;

/** The operator's dashboard, for anybody else the page does not exist. */
export default function Admin() {
  const stats = createMemo(() => getAdminStats());
  return (
    <Show when={stats()} fallback={<NotFound />}>
      {(held) => (
        <AppPage>
          <Meta name="robots" content="noindex" />
          <Dashboard stats={held()} />
        </AppPage>
      )}
    </Show>
  );
}
