import { For } from "solid-js";
import { useT } from "../../../i18n";
import { useHref } from "../../../i18n/routing";
import { COUNTRY_FILTERS, CURRENCIES } from "../../../lib/config/constants";
import { buttonVariants } from "../../ui/button";
import { Input } from "../../ui/input";

const field =
  "h-9 rounded-md bg-card px-2.5 text-sm ring-1 ring-foreground/10 outline-none focus-visible:ring-ring";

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
      <select
        name="country"
        class={field}
        value={props.country}
        aria-label={t("SALARIES.COUNTRY")}
      >
        <For each={COUNTRY_FILTERS}>
          {(c) => <option value={c.code}>{t(c.key)}</option>}
        </For>
      </select>
      <select
        name="currency"
        class={field}
        value={props.currency}
        aria-label={t("SALARIES.CURRENCY")}
      >
        <For each={CURRENCIES}>
          {(code) => <option value={code}>{code}</option>}
        </For>
      </select>
      <button type="submit" class={[buttonVariants("brand"), "px-5"]}>
        {t("SALARIES.SUBMIT")}
      </button>
    </form>
  );
}
