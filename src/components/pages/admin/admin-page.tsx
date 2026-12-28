import { Meta } from "@solidjs/meta";
import { revalidate } from "@solidjs/router";
import type { JSX } from "@solidjs/web";
import { Show, createMemo, onSettled } from "solid-js";
import { AppPage } from "@/components/layout/app/app-page";
import { useLocale, useT } from "@/i18n";
import { getAdminStats } from "@/lib/api/queries";
import { ago } from "@/lib/utils/format";
import type { AdminStats } from "@/openapi";
import NotFound from "@/routes/[...404]";
import { AdminTabs } from "./admin-tabs";

const RELOAD = 60_000;

/** The frame of every operator page, read again each minute. For anybody else the page does not exist. */
export function AdminPage(props: {
  children: (stats: () => AdminStats) => JSX.Element;
}) {
  const t = useT();
  const locale = useLocale();
  const stats = createMemo(() => getAdminStats());
  onSettled(() => {
    const timer = setInterval(() => {
      if (!document.hidden) void revalidate(getAdminStats.key);
    }, RELOAD);
    return () => clearInterval(timer);
  });
  return (
    <Show when={stats()} fallback={<NotFound />}>
      {(held) => (
        <AppPage>
          <Meta name="robots" content="noindex" />
          <AdminTabs />
          <div class="mx-auto flex w-full max-w-6xl flex-col gap-4">
            {props.children(held)}
            <p class="text-[13px] text-muted-foreground">
              <Show when={held().counted_at} fallback={t("ADMIN.COUNTING")}>
                {(at) => (
                  <>{t("ADMIN.COUNTED", { ago: ago(at(), locale()) })}</>
                )}
              </Show>
            </p>
          </div>
        </AppPage>
      )}
    </Show>
  );
}
