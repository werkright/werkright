import type { RouteDefinition } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import SalaryRange from "@/components/elements/salary/salary-range";
import { SalarySearch } from "@/components/pages/salaries/salary-search";
import { useSearch } from "@/hooks/ui/use-search";
import { useLocale, useT } from "@/i18n";
import { getSalaries } from "@/lib/api/queries";
import { money } from "@/lib/utils/format";
import { Card } from "@/components/ui/card";
import { SideCard } from "@/components/elements/feedback/side-card";
import { UserRow } from "@/components/elements/account/user-row";
import { AppPage } from "@/components/layout/app/app-page";

export const route = {
  preload: ({ location }) => {
    const p = new URLSearchParams(location.search);
    void getSalaries(
      p.get("q") ?? "",
      p.get("country") ?? "",
      p.get("currency") ?? "",
    );
  },
} satisfies RouteDefinition;

/** Not in Jobright, drawn in its shell, pay spread of open jobs that state their salary. */
export default function Salaries() {
  const t = useT();
  const locale = useLocale();
  const search = useSearch();
  const result = createMemo(() =>
    getSalaries(search("q"), search("country"), search("currency")),
  );
  const format = (amount: number) => money(amount, result().currency, locale());

  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <SideCard icon="icon-[lucide--info]" title={t("SALARIES.ABOUT")}>
            <p class="py-1">{t("SALARIES.NOTE")}</p>
          </SideCard>
        </>
      }
    >
      <SalarySearch
        q={search("q")}
        country={search("country")}
        currency={result().currency}
      />

      <Card variant="flat" class="p-6">
        <Show
          when={result().range}
          fallback={
            <p class="py-10 text-center text-muted-foreground">
              {t("SALARIES.TOO_FEW")}
            </p>
          }
        >
          {(range) => (
            <SalaryRange
              range={range()}
              count={result().count}
              format={format}
            />
          )}
        </Show>
      </Card>
    </AppPage>
  );
}
