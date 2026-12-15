import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import SalaryRange from "@/components/elements/salary/salary-range";
import { SalarySearch } from "@/components/pages/salaries/salary-search";
import { useLocale, useT } from "@/i18n";
import { getSalaries } from "@/lib/api/queries";
import { money } from "@/lib/utils/format";
import { Card } from "@/components/ui/card";
type Search = { q: string; country: string; currency: string };

export const route = {
  preload: ({ location }) => {
    const p = new URLSearchParams(location.search);
    void getSalaries(
      p.get("q") ?? "",
      p.get("country") ?? "",
      p.get("currency") ?? "EUR",
    );
  },
} satisfies RouteDefinition;

/** Not in Jobright: pay spread of open jobs that state their salary. */
export default function Salaries() {
  const t = useT();
  const locale = useLocale();
  const [params] = useSearchParams<Search>();
  const result = createMemo(() =>
    getSalaries(params.q ?? "", params.country ?? "", params.currency ?? "EUR"),
  );
  const format = (amount: number) => money(amount, result().currency, locale());

  return (
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <SalarySearch
        q={params.q ?? ""}
        country={params.country ?? ""}
        currency={params.currency ?? "EUR"}
      />

      <Card as="section" class="p-6">
        <Show
          when={
            result().count >= 5 &&
            result().p10 != null &&
            result().p90 != null &&
            result().median != null
          }
          fallback={
            <p class="py-10 text-center text-muted-foreground">
              {t("SALARIES.TOO_FEW")}
            </p>
          }
        >
          <SalaryRange
            p10={result().p10 ?? 0}
            p25={result().p25 ?? 0}
            median={result().median ?? 0}
            p75={result().p75 ?? 0}
            p90={result().p90 ?? 0}
            count={result().count}
            format={format}
          />
        </Show>
      </Card>
      <p class="px-2 text-xs text-muted-foreground">{t("SALARIES.NOTE")}</p>
    </div>
  );
}
