import { useLocale, useT } from "@/i18n";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { money, payRange } from "@/lib/utils/format";
import type { Job } from "@/openapi";

/** The posting's own pay as text, null when it states none. */
export function useStatedPay(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  return () =>
    payRange(job().pay, locale(), {
      to: t("PAY.TO"),
      per: (period) => t("PAY.PER", { period: t(PERIOD_LABELS[period]) }),
    }) ??
    job().pay_text ??
    null;
}

/** The stated pay split for the salary tile, lowest, highest and the period, null when none is stated. */
export function usePayParts(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  const figure = (amount: number | null | undefined) =>
    amount == null ? null : money(amount, job().pay?.currency, locale());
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
        ? t("PAY.PER", { period: t(PERIOD_LABELS[period]) })
        : null,
    };
  };
}

/** werkright's estimate for the salary tile when the posting states no pay, null without one. */
export function useEstimateParts(job: () => Job) {
  const locale = useLocale();
  return () => {
    const estimate = job().pay_estimate;
    if (!estimate) return null;
    return {
      low: money(estimate.low, estimate.currency, locale()),
      mid: money(estimate.mid, estimate.currency, locale()),
      high: money(estimate.high, estimate.currency, locale()),
      // Freelance projects get a day rate, employee jobs a full time yearly salary.
      day: estimate.period === "day",
    };
  };
}
