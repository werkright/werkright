import { useLocale, useT } from "@/i18n";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { payRange } from "@/lib/utils/format";
import type { Job } from "@/openapi/model";

/** The posting's own pay as text, null when it states none. */
export function useStatedPay(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  return () =>
    payRange(job().pay, locale(), {
      to: t("PAY.TO"),
      per: (p) =>
        t("PAY.PER", { period: PERIOD_LABELS[p] ? t(PERIOD_LABELS[p]) : p }),
    }) ??
    job().pay_text ??
    null;
}

/** The stated pay split for the salary tile, lowest, highest and the period, null when none is stated. */
export function usePayParts(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  const figure = (amount: number | null | undefined) =>
    payRange(
      { min: amount, max: amount, currency: job().pay?.currency },
      locale(),
      { to: "", per: () => "" },
    );
  return () => {
    const pay = job().pay;
    const low = figure(pay?.min ?? pay?.max);
    const high = figure(pay?.max ?? pay?.min);
    if (!low || !high) return null;
    const period = pay?.period;
    return {
      low,
      high: high === low ? null : high,
      period: period
        ? t("PAY.PER", {
            period: PERIOD_LABELS[period] ? t(PERIOD_LABELS[period]) : period,
          })
        : null,
    };
  };
}
