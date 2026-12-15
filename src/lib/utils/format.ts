import type { Locale } from "../../i18n";
import type { Pay } from "../../openapi/model";

const intlLocale = (l: Locale) => (l === "de" ? "de-DE" : "en-GB");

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
  const nf = new Intl.NumberFormat(intlLocale(locale), {
    style: pay.currency ? "currency" : "decimal",
    currency: pay.currency ?? undefined,
    maximumFractionDigits: 0,
  });
  const range =
    low === high
      ? nf.format(low)
      : `${nf.format(low)} ${words.to} ${nf.format(high)}`;
  return pay.period ? `${range} ${words.per(pay.period)}` : range;
}

export function sourceName(source: string): string {
  return source.replace(/^(ats|board|api|feed)\./, "");
}

export function money(
  amount: number,
  currency: string,
  locale: Locale,
): string {
  return new Intl.NumberFormat(intlLocale(locale), {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}
