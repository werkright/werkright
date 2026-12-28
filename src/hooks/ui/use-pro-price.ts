import { createMemo } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { getBuyerCountry } from "@/lib/api/queries";
import {
  PRICE_CURRENCY,
  PRO_NET,
  VAT_RATES,
  intlLocale,
} from "@/lib/config/constants";
import { money } from "@/lib/utils/format";

/** What Pro costs a month where the visitor is, with the country's VAT, and the words that say so. */
export function useProPrice() {
  const t = useT();
  const locale = useLocale();
  const country = createMemo(() => getBuyerCountry());
  const rate = () => VAT_RATES[country()];
  const price = () =>
    money(
      Math.round(PRO_NET * (100 + (rate() ?? 0))) / 100,
      PRICE_CURRENCY,
      locale(),
    );
  const tax = () => {
    const percent = rate();
    if (percent === undefined) return t("PLAN.TAX_ON_TOP");
    return t("PLAN.TAX_INCLUDED", {
      rate: percent.toLocaleString(intlLocale(locale())),
      country:
        new Intl.DisplayNames(intlLocale(locale()), { type: "region" }).of(
          country(),
        ) ?? country(),
    });
  };
  return { price, tax };
}
