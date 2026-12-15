import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import { buttonVariants } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useLocale, useT, type MessageKey } from "../i18n";
import { useHref } from "../i18n/routing";
import { getSalaries } from "../lib/api";
import { money } from "../lib/format";
import SalaryRange from "../components/salary-range";

type Search = { q: string; country: string; currency: string };

const countries: { code: string; key: MessageKey }[] = [
  { code: "", key: "FILTER.ALL" },
  { code: "DE", key: "FILTER.DE" },
  { code: "AT", key: "FILTER.AT" },
  { code: "CH", key: "FILTER.CH" },
];
const currencies = ["EUR", "CHF", "GBP", "USD"];
const field =
  "h-9 rounded-md bg-card px-2.5 text-sm ring-1 ring-foreground/10 outline-none focus-visible:ring-ring";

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
  const href = useHref();
  const [params] = useSearchParams<Search>();
  const result = createMemo(() =>
    getSalaries(params.q ?? "", params.country ?? "", params.currency ?? "EUR"),
  );
  const format = (amount: number) => money(amount, result().currency, locale());

  return (
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <form
        action={href("/salaries")}
        method="get"
        class="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-3 ring-1 ring-foreground/10"
      >
        <Input
          name="q"
          value={params.q ?? ""}
          placeholder={t("SALARIES.PLACEHOLDER")}
          class="min-w-48 flex-1"
        />
        <select
          name="country"
          class={field}
          value={params.country ?? ""}
          aria-label={t("SALARIES.COUNTRY")}
        >
          <For each={countries}>
            {(c) => <option value={c.code}>{t(c.key)}</option>}
          </For>
        </select>
        <select
          name="currency"
          class={field}
          value={params.currency ?? "EUR"}
          aria-label={t("SALARIES.CURRENCY")}
        >
          <For each={currencies}>
            {(code) => <option value={code}>{code}</option>}
          </For>
        </select>
        <button type="submit" class={[buttonVariants("brand"), "px-5"]}>
          {t("SALARIES.SUBMIT")}
        </button>
      </form>

      <section class="rounded-2xl bg-card p-6 ring-1 ring-foreground/10">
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
      </section>
      <p class="px-2 text-xs text-muted-foreground">{t("SALARIES.NOTE")}</p>
    </div>
  );
}
