import type { Locale } from "@/i18n";
import { intlLocale } from "@/lib/config/constants";
import type { Pay, PayPeriod } from "@/openapi";

/** Today in the visitor's time zone, in the API's date format ("2026-12-17"). */
export const today = () => Temporal.Now.plainDateISO().toString();

/** A date ("2026-12-17") or a timestamp as a medium date in the visitor's time zone. */
export function formatDay(value: string, locale: Locale): string {
  const date =
    value.length === 10
      ? Temporal.PlainDate.from(value)
      : Temporal.Instant.from(value)
          .toZonedDateTimeISO(Temporal.Now.timeZoneId())
          .toPlainDate();
  return date.toLocaleString(intlLocale(locale), { dateStyle: "medium" });
}

export function ago(iso: string, locale: Locale): string {
  const secs = Temporal.Instant.from(iso)
    .since(Temporal.Now.instant())
    .total("seconds");
  const rtf = new Intl.RelativeTimeFormat(intlLocale(locale), {
    numeric: "auto",
  });
  const units: [Intl.RelativeTimeFormatUnit, number][] = [
    ["day", 86400],
    ["hour", 3600],
    ["minute", 60],
  ];
  for (const [unit, size] of units) {
    if (Math.abs(secs) >= size)
      return rtf.format(Math.round(secs / size), unit);
  }
  return rtf.format(0, "minute");
}

export function isNew(iso: string): boolean {
  return (
    Temporal.Now.instant().since(Temporal.Instant.from(iso)).total("hours") < 72
  );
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

export function sourceName(source: string): string {
  return source.replace(/^(ats|board|api|feed)\./, "");
}

/** An amount in its currency, a plain number when the posting names none. */
export function money(
  amount: number,
  currency: string | null | undefined,
  locale: Locale,
): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: currency ? "currency" : "decimal",
    currency: currency ?? undefined,
    maximumFractionDigits: 0,
  }).format(amount);
}
