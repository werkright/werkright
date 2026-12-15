import { useSearchParams, type RouteDefinition } from "@solidjs/router";
import { For, Show, createMemo } from "solid-js";
import { buttonVariants } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { useLocale, useT, type MessageKey } from "../i18n";
import { useHref } from "../i18n/routing";
import { getSalaries } from "../lib/api";
import { money } from "../lib/format";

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

function SalaryRange(props: {
  p10: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
  count: number;
  format: (amount: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const at = (amount: number) =>
    `${((amount - props.p10) / Math.max(1, props.p90 - props.p10)) * 100}%`;
  return (
    <div class="flex flex-col gap-6">
      <div>
        <div class="text-[13px] font-semibold text-muted-foreground uppercase">
          {t("SALARIES.MEDIAN")}
        </div>
        <div class="text-4xl font-bold tracking-tight">
          {props.format(props.median)}
          <span class="ml-2 text-base font-normal text-muted-foreground">
            {t("SALARIES.PER_YEAR")}
          </span>
        </div>
        <div class="mt-1 text-sm text-muted-foreground">
          {t("SALARIES.BASED_ON", { n: props.count.toLocaleString(locale()) })}
        </div>
      </div>
      <div class="relative h-3 rounded-full bg-muted">
        <div
          class="absolute inset-y-0 rounded-full bg-brand"
          style={{
            left: at(props.p25),
            right: `calc(100% - ${at(props.p75)})`,
          }}
        />
        <div
          class="absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full bg-foreground"
          style={{ left: at(props.median) }}
        />
      </div>
      <dl class="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt class="text-muted-foreground">{t("SALARIES.LOW")}</dt>
          <dd class="font-semibold">{props.format(props.p10)}</dd>
        </div>
        <div class="text-center">
          <dt class="text-muted-foreground">{t("SALARIES.MIDDLE")}</dt>
          <dd class="font-semibold">
            {props.format(props.p25)} {t("PAY.TO")} {props.format(props.p75)}
          </dd>
        </div>
        <div class="text-right">
          <dt class="text-muted-foreground">{t("SALARIES.HIGH")}</dt>
          <dd class="font-semibold">{props.format(props.p90)}</dd>
        </div>
      </dl>
    </div>
  );
}
