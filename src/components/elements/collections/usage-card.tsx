import { Errored, Loading, Show, createMemo } from "solid-js";
import { SideCard } from "@/components/elements/feedback/side-card";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getPlan } from "@/lib/api/queries";
import { USAGE_ROWS } from "@/lib/config/constants";
import { PlanUsage } from "./plan-usage";

/** What is left today, for those who use the agent or save searches. */
export function UsageCard() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const plan = createMemo(() =>
    collections.me() ? getPlan(false) : undefined,
  );
  const usage = () => {
    const now = plan()?.usage;
    return now && USAGE_ROWS.some((row) => now[row.id].used) ? now : undefined;
  };
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <Show when={usage()}>
          {(now) => (
            <SideCard icon="icon-[lucide--gauge]" title={t("PLAN.USAGE")}>
              <PlanUsage usage={now()} />
              <a
                href={href("/settings", undefined, { tab: "plan" })}
                class="mt-3 block border-t pt-2 text-xs/4 hover:underline"
              >
                {t("PLAN.SEE")}
              </a>
            </SideCard>
          )}
        </Show>
      </Loading>
    </Errored>
  );
}
