import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { For } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { COUNTRY_FILTERS, CURRENCIES } from "@/lib/config/constants";

/** Title, country and currency, submitted as a plain GET form. */
export function SalarySearch(props: {
  q: string;
  country: string;
  currency: string;
}) {
  const t = useT();
  const href = useHref();
  const countries = () =>
    COUNTRY_FILTERS.map((c) => ({ value: c.code, label: t(c.key) }));
  const currencies = CURRENCIES.map((code) => ({ value: code, label: code }));
  return (
    <form action={href("/salaries")} method="get">
      <Card class="flex-row flex-wrap items-center gap-2 p-3">
        <Input
          name="q"
          defaultValue={props.q}
          placeholder={t("SALARIES.PLACEHOLDER")}
          class="min-w-48 flex-1"
        />
        <Select name="country" defaultValue={props.country} items={countries()}>
          <SelectTrigger aria-label={t("SALARIES.COUNTRY")}>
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
          items={currencies}
        >
          <SelectTrigger aria-label={t("SALARIES.CURRENCY")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <For each={currencies}>
              {(currency) => (
                <SelectItem value={currency.value}>{currency.label}</SelectItem>
              )}
            </For>
          </SelectContent>
        </Select>
        <Button type="submit" variant="brand" size="cta">
          {t("SALARIES.SUBMIT")}
        </Button>
      </Card>
    </form>
  );
}
