import { Meta } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { ogUrl } from "@/og/links";
import SalaryRange from "@/components/elements/salary/salary-range";
import { OccupationOverview } from "@/components/pages/salaries/occupation-overview";
import { SalarySearch } from "@/components/pages/salaries/salary-search";
import { readSearch, searches, useRouteSearch } from "@/i18n/routing";
import { useLocale, useT } from "@/i18n";
import { getSalaries } from "@/lib/api/queries";
import { SALARY_KIND_KEYS } from "@/lib/config/constants";
import { OCCUPATION_PAGES } from "@/lib/config/occupations";
import { JobKind } from "@/openapi";
import { money } from "@/lib/utils/format";
import { useRateNote } from "@/hooks/jobs/use-stated-pay";
import { Card } from "@/components/ui/card";
import { SideCard } from "@/components/elements/feedback/side-card";
import { UserRow } from "@/components/elements/account/user-row";
import { AppPage } from "@/components/layout/app/app-page";

export const route = {
  preload: ({ location }) => {
    const s = readSearch(searches["/salaries"], location.search);
    void getSalaries(s.kind, s.q, s.country, s.currency);
  },
} satisfies RouteDefinition;

/** Not in Jobright, drawn in its shell, pay spread of open jobs that state their salary. */
export default function Salaries() {
  const t = useT();
  const locale = useLocale();
  const search = useRouteSearch(searches["/salaries"]);
  const result = createMemo(() =>
    getSalaries(search().kind, search().q, search().country, search().currency),
  );
  const format = (amount: number) => money(amount, result().currency, locale());
  const rateNote = useRateNote(() => result().rate_date);

  return (
    <AppPage
      aside={
        <>
          <UserRow />
          <SideCard icon="icon-[lucide--info]" title={t("SALARIES.ABOUT")}>
            <p class="py-1">{t(SALARY_KIND_KEYS[search().kind].note)}</p>
            <p class="py-1">{rateNote()}</p>
          </SideCard>
        </>
      }
    >
      <Show when={result().range}>
        <Meta
          property="og:image"
          content={ogUrl(
            "salary",
            { ...search(), locale: locale() },
            env.VITE_SITE_URL,
          )}
        />
      </Show>
      <SalarySearch
        kind={search().kind}
        q={search().q}
        country={search().country}
        currency={search().currency}
      />

      <Card variant="flat" class="p-6">
        <Show
          when={result().range}
          fallback={
            <p class="py-10 text-center text-balance text-muted-foreground">
              {t(SALARY_KIND_KEYS[search().kind].tooFew)}
            </p>
          }
        >
          {(range) => (
            <SalaryRange
              kind={search().kind}
              range={range()}
              count={result().count}
              format={format}
            />
          )}
        </Show>
      </Card>
      <Show when={OCCUPATION_PAGES && search().kind === JobKind.job}>
        <OccupationOverview country={search().country || "DE"} />
      </Show>
    </AppPage>
  );
}
