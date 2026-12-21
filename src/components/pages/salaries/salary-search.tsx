import { For } from "solid-js";
import { Button } from "@/components/ui/button";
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
import { COUNTRY_FILTERS, CURRENCIES } from "@/lib/config/constants";

/** Jobright's chip row as a GET form, title, country, currency and the mint button. */
export function SalarySearch(props: {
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
    <form
      action={href("/salaries")}
      method="get"
      class="mb-4 flex flex-wrap items-center gap-1"
    >
      <Input
        name="q"
        variant="chip"
        defaultValue={props.q}
        placeholder={t("SALARIES.PLACEHOLDER")}
        aria-label={t("SALARIES.PLACEHOLDER")}
        class="w-72"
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
        {t("SALARIES.SUBMIT")}
      </Button>
    </form>
  );
}
