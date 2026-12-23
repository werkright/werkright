import { For } from "solid-js";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  COUNTRY_FILTERS,
  CURRENCIES,
  SALARY_KIND_KEYS,
} from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { JobKind } from "@/openapi";

/** Employed or freelance as links, then Jobright's chip row as a GET form, title, country, currency and the mint button. */
export function SalarySearch(props: {
  kind: JobKind;
  q: string;
  country: string;
  currency: string;
}) {
  const t = useT();
  const href = useHref();
  const countries = () =>
    COUNTRY_FILTERS.map((c) => ({ value: c.code, label: t(c.key) }));
  // Empty asks for the country's own currency, so a new country brings its currency along.
  const currencies = () => [
    { value: "", label: t("SALARIES.LOCAL_CURRENCY") },
    ...CURRENCIES.map((code) => ({ value: code, label: code })),
  ];
  return (
    <>
      <nav class="mb-2 flex items-center gap-1" aria-label={t("SALARIES.KIND")}>
        <For each={Object.values(JobKind)}>
          {(kind) => (
            <a
              href={href("/salaries", undefined, {
                kind: kind === JobKind.job ? undefined : kind,
                q: props.q,
                country: props.country,
                currency: props.currency,
              })}
              aria-current={kind === props.kind ? "page" : undefined}
              class={cn(
                buttonVariants({
                  variant: kind === props.kind ? "chip-active" : "chip",
                  size: "chip",
                }),
              )}
            >
              {t(SALARY_KIND_KEYS[kind].label)}
            </a>
          )}
        </For>
      </nav>
      <form
        action={href("/salaries")}
        method="get"
        class="mb-4 flex flex-wrap items-center gap-1"
      >
        <input type="hidden" name="kind" value={props.kind} />
        <Input
          name="q"
          variant="chip"
          defaultValue={props.q}
          placeholder={t("SALARIES.PLACEHOLDER")}
          aria-label={t("SALARIES.PLACEHOLDER")}
          class="w-full sm:w-auto sm:max-w-72 sm:min-w-32 sm:flex-1"
        />
        <Select name="country" defaultValue={props.country} items={countries()}>
          <SelectTrigger
            size="sm"
            variant="chip"
            aria-label={t("SALARIES.COUNTRY")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={countries()}>
              {(country) => (
                <SelectItem value={country.value}>{country.label}</SelectItem>
              )}
            </For>
          </SelectContent>
        </Select>
        <Select
          name="currency"
          defaultValue={props.currency}
          items={currencies()}
        >
          <SelectTrigger
            size="sm"
            variant="chip"
            aria-label={t("SALARIES.CURRENCY")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={currencies()}>
              {(currency) => (
                <SelectItem value={currency.value}>{currency.label}</SelectItem>
              )}
            </For>
          </SelectContent>
        </Select>
        <Button type="submit" variant="brand" size="cta">
          {t(SALARY_KIND_KEYS[props.kind].submit)}
        </Button>
      </form>
    </>
  );
}
