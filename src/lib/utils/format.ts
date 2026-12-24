import type { Locale, useT } from "@/i18n";
import { intlLocale, SOURCE_NAMES } from "@/lib/config/constants";
import type { Pay, PayPeriod } from "@/openapi";

/** Today in the visitor's time zone, in the API's date format ("2026-12-17"). */
export const today = () => Temporal.Now.plainDateISO().toString();

/** The instant a day picked by hand is stored under, now for today, so entries of one day keep their order. */
export const dayStamp = (day: string) =>
  day === today() ? Temporal.Now.instant().toString() : `${day}T12:00:00Z`;

/** The calendar day of a date ("2026-12-17") or a timestamp in the visitor's time zone. */
export const dayOf = (value: string) =>
  value.length === 10
    ? Temporal.PlainDate.from(value)
    : Temporal.Instant.from(value)
        .toZonedDateTimeISO(Temporal.Now.timeZoneId())
        .toPlainDate();

/** A date or a timestamp as a medium date. */
export const formatDay = (value: string, locale: Locale) =>
  dayOf(value).toLocaleString(intlLocale(locale), { dateStyle: "medium" });

/** A timestamp with its time for a receipt, on the operator's clock as the server has no other. */
export const formatMoment = (value: string, locale: Locale) =>
  Temporal.Instant.from(value).toLocaleString(intlLocale(locale), {
    dateStyle: "long",
    timeStyle: "long",
    timeZone: "Europe/Berlin",
  });

export function ago(iso: string, locale: Locale): string {
  const then = Temporal.Instant.from(iso);
  const minutes = then.since(Temporal.Now.instant()).total("minutes");
  const format = (
    n: number,
    unit: Intl.RelativeTimeFormatUnit,
    numeric: "auto" | "always" = "always",
  ) =>
    new Intl.RelativeTimeFormat(intlLocale(locale), { numeric }).format(
      Math.trunc(n),
      unit,
    );
  if (Math.abs(minutes) < 1) return format(0, "minute", "auto");
  if (Math.abs(minutes) < 60) return format(minutes, "minute");
  if (Math.abs(minutes) < 1440) return format(minutes / 60, "hour");
  // From a day on by the calendar, as the full date beside it counts.
  const days = Temporal.Now.plainDateISO().until(dayOf(iso)).days;
  if (Math.abs(days) < 14) return format(days, "day", "auto");
  if (Math.abs(days) < 31) return format(days / 7, "week");
  if (Math.abs(days) < 366) return format(days / 30.44, "month");
  return format(days / 365.25, "year");
}

/** "65.000 € to 80.000 € per year". Returns null when the posting states no figure. */
/** Pay the source does not state in a field: read from the ad text by a rule or the pay model. */
export const payFromText = (pay: Pay | null | undefined) =>
  pay?.from === "description" || pay?.from === "model";

export function payRange(
  pay: Pay | null | undefined,
  locale: Locale,
  words: {
    to: string;
    from: (amount: string) => string;
    upTo: (amount: string) => string;
    per: (period: PayPeriod) => string;
  },
): string | null {
  if (!pay) return null;
  const low = pay.min == null ? null : money(pay.min, pay.currency, locale);
  const high = pay.max == null ? null : money(pay.max, pay.currency, locale);
  let range: string;
  if (low && high) range = low === high ? low : `${low} ${words.to} ${high}`;
  else if (low) range = words.from(low);
  else if (high) range = words.upTo(high);
  else return null;
  return pay.period ? `${range} ${words.per(pay.period)}` : range;
}

export function sourceName(source: string, t: ReturnType<typeof useT>): string {
  if (source === "career-pages") return t("JOB.SOURCE_CAREER_PAGE");
  const id = source.replace(/^(ats|board|api|feed)\./, "");
  return SOURCE_NAMES[id] ?? id;
}

/** An amount in its currency, a plain number when the posting names none. */
export function money(
  amount: number,
  currency: string | null | undefined,
  locale: Locale,
): string {
  // Hourly pay often has cents.
  const digits = Math.abs(amount) < 1000 && !Number.isInteger(amount) ? 2 : 0;
  return new Intl.NumberFormat(intlLocale(locale), {
    style: currency ? "currency" : "decimal",
    currency: currency ?? undefined,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(amount);
}
