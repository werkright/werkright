import type { Locale, useT } from "@/i18n";
import type { RouteSearch } from "@/i18n/routing";
import {
  CONTRACT_FILTERS,
  CONTRACT_LABELS,
  COUNTRY_FILTERS,
  FIELD_FILTERS,
  JOB_FIELD_LABELS,
  MARKET_CODES,
  POSTED_LABELS,
  REGION_CODES,
  REGION_LABELS,
  SENIORITY_FILTERS,
  SENIORITY_LABELS,
  WORKING_TIME_LABELS,
  WORKPLACE_LABELS,
  type RegionCode,
} from "@/lib/config/constants";
import { money } from "@/lib/utils/format";
import { listOf } from "@/lib/utils/search";
import { JobKind } from "@/openapi";

type Translate = ReturnType<typeof useT>;

/** The labels of the picked values of a comma separated filter, in the options' order. */
const names = <T extends string>(
  list: string,
  options: readonly T[],
  label: (v: T) => string,
) =>
  options
    .filter((o) => listOf(list).includes(o))
    .map(label)
    .join(" / ");

/** The regions of the picked countries, the region chip's options. */
export const regionsOf = (countries: string): RegionCode[] =>
  listOf(countries).flatMap((c) => REGION_CODES[c] ?? []);

/** The currency the API filters pay in, the picked countries' own when they share one, else EUR. */
export const payCurrency = (countries: string) => {
  const all = new Set(
    listOf(countries).map((c) =>
      c === "CH" ? "CHF" : c === "GB" ? "GBP" : "EUR",
    ),
  );
  return all.size === 1 ? ([...all][0] ?? "EUR") : "EUR";
};

export const countryOf = (code: string) =>
  COUNTRY_FILTERS.find((c) => c.code === code) ?? COUNTRY_FILTERS[0];

export const fieldLabel = (
  t: Translate,
  v: (typeof FIELD_FILTERS)[number] | "",
) =>
  v === "it"
    ? t("FILTER.FIELD_IT")
    : v
      ? t(JOB_FIELD_LABELS[v])
      : t("FILTER.FIELD_ALL");

/** A list search named after its filters, as the chips show them. */
export function searchLabel(
  t: Translate,
  locale: Locale,
  kind: JobKind,
  search: RouteSearch<"/jobs">,
) {
  const freelance = kind === JobKind.freelance;
  return (
    [
      search.q,
      names(search.field, FIELD_FILTERS, (v) => fieldLabel(t, v)),
      names(search.country, MARKET_CODES, (c) => t(countryOf(c).key)),
      names(search.region, regionsOf(search.country), (r) =>
        t(REGION_LABELS[r]),
      ),
      names(search.contract, CONTRACT_FILTERS, (c) => t(CONTRACT_LABELS[c])),
      search.time && t(WORKING_TIME_LABELS[search.time]),
      names(search.level, SENIORITY_FILTERS, (l) => t(SENIORITY_LABELS[l])),
      search.workplace && t(WORKPLACE_LABELS[search.workplace]),
      search.posted && t(POSTED_LABELS[search.posted]),
      search.pay > 0 &&
        t(freelance ? "FILTER.RATE_AT_LEAST" : "FILTER.PAY_AT_LEAST", {
          amount: money(search.pay, payCurrency(search.country), locale),
        }),
    ]
      .filter(Boolean)
      .join(", ") || t(freelance ? "SEARCH.ALL_FREELANCE" : "SEARCH.ALL_JOBS")
  );
}
