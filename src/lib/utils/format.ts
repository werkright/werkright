import type { Locale } from "@/i18n";
import { intlLocale } from "@/lib/config/constants";
import type { Pay } from "@/openapi/model";

export function ago(iso: string, locale: Locale): string {
  const secs = (new Date(iso).getTime() - Date.now()) / 1000;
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
  return Date.now() - new Date(iso).getTime() < 3 * 86400 * 1000;
}

/** "65.000 € to 80.000 € per year". Returns null when the posting states no figure. */
export function payRange(
  pay: Pay | null | undefined,
  locale: Locale,
  words: { to: string; per: (period: string) => string },
): string | null {
  const low = pay?.min ?? pay?.max;
  const high = pay?.max ?? pay?.min;
  if (!pay || low == null || high == null) return null;
  const fmt = (amount: number) => money(amount, pay.currency, locale);
  const range =
    low === high ? fmt(low) : `${fmt(low)} ${words.to} ${fmt(high)}`;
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
