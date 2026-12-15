import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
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
  return (
    <form
      action={href("/salaries")}
      method="get"
      class="flex flex-wrap items-center gap-2 rounded-2xl bg-card p-3 ring-1 ring-foreground/10"
    >
      <Input
        name="q"
        value={props.q}
        placeholder={t("SALARIES.PLACEHOLDER")}
        class="min-w-48 flex-1"
      />
      <Select
        name="country"
        value={props.country}
        aria-label={t("SALARIES.COUNTRY")}
        options={COUNTRY_FILTERS.map((c) => ({
          value: c.code,
          label: t(c.key),
        }))}
      />
      <Select
        name="currency"
        value={props.currency}
        aria-label={t("SALARIES.CURRENCY")}
        options={CURRENCIES.map((code) => ({ value: code, label: code }))}
      />
      <Button type="submit" variant="brand" class="px-5">
        {t("SALARIES.SUBMIT")}
      </Button>
    </form>
  );
}
