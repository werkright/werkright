import { useLocale, useT } from "@/i18n";
import { PERIOD_LABELS } from "@/lib/config/constants";
import { formatDay, money, payRange } from "@/lib/utils/format";
import { ContractKind, type Job } from "@/openapi";

/** The posting's own pay, else the one another board's ad of the same job states. */
const statedPay = (job: Job) => job.pay ?? job.pay_elsewhere?.pay;

/** The stated pay as text, null when neither the posting nor another ad of the job states one. */
export function useStatedPay(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  return () => {
    // Words such as "competitive" state no pay.
    const words = job().pay_text;
    return (
      payRange(statedPay(job()), locale(), {
        to: t("PAY.TO"),
        from: (amount) => t("PAY.FROM", { amount }),
        upTo: (amount) => t("PAY.UP_TO", { amount }),
        per: (period) => t("PAY.PER", { period: t(PERIOD_LABELS[period]) }),
      }) ?? (words && /\d/.test(words) ? words : null)
    );
  };
}

/** What the figure is, stated or estimated, salary or rate, or that there is none. */
export function usePayTitle(job: () => Job) {
  const t = useT();
  const text = useStatedPay(job);
  return () => {
    const freelance = job().contract === ContractKind.freelance;
    if (text()) return t(freelance ? "SALARY.RATE" : "SALARY.TITLE");
    const estimate = job().pay_estimate;
    if (estimate)
      return t(
        estimate.period === "day" ? "SALARY.ESTIMATED_DAY" : "SALARY.ESTIMATED",
      );
    return t(freelance ? "SALARY.RATE_NONE" : "SALARY.NONE");
  };
}

/** The stated pay split for the salary tile, lowest, highest and the period, null when none is stated. */
export function usePayParts(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  const figure = (amount: number | null | undefined) =>
    amount == null ? null : money(amount, statedPay(job())?.currency, locale());
  return () => {
    const pay = statedPay(job());
    const from = figure(pay?.min);
    const to = figure(pay?.max);
    if (!from && !to) return null;
    const period = pay?.period;
    return {
      from,
      to,
      // The figure to show large, an open end named ("from", "up to").
      low:
        from && to
          ? from
          : from
            ? t("PAY.FROM", { amount: from })
            : t("PAY.UP_TO", { amount: to ?? "" }),
      high: from && to && to !== from ? to : null,
      period: period
        ? t("PAY.PER", { period: t(PERIOD_LABELS[period]) })
        : null,
      // Hourly to monthly pay also as the full time year it is filtered and compared by.
      yearly:
        period && period !== "year" && period !== "day" && pay?.yearly
          ? `${t("FX.ABOUT", { amount: figure(pay.yearly) ?? "" })} ${t("PAY.PER", { period: t(PERIOD_LABELS.year) })}`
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

/** The pay the job list filtered by, in the list's currency, when the job's pay is in another, null otherwise. */
export function useConvertedPay(job: () => Job) {
  const t = useT();
  const locale = useLocale();
  return () => {
    const converted = job().pay_converted;
    if (!converted) return null;
    const amount = money(converted.amount, converted.currency, locale());
    const period = t(PERIOD_LABELS[converted.per_day ? "day" : "year"]);
    return `${t("FX.ABOUT", { amount })} ${t("PAY.PER", { period })}`;
  };
}

/** Where converted amounts come from, cited wherever one is shown. */
export function useRateNote(rateDate: () => string | null | undefined) {
  const t = useT();
  const locale = useLocale();
  return () => {
    const date = rateDate();
    return date
      ? t("FX.ECB", { date: formatDay(date, locale()) })
      : t("FX.FIXED");
  };
}
