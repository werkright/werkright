import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import type { RouteSearch } from "@/i18n/routing";
import { buttonVariants } from "@/components/ui/button";
import {
  CONTRACT_FILTERS,
  COUNTRY_FILTERS,
  MARKET_CODES,
  CONTRACT_LABELS,
  COUNT_KEYS,
  FIELD_FILTERS,
  JOB_FIELD_LABELS,
  POSTED_FILTERS,
  POSTED_LABELS,
  WORKPLACE_FILTERS,
  WORKPLACE_LABELS,
  REGION_CODES,
  REGION_LABELS,
  type RegionCode,
  SENIORITY_FILTERS,
  SENIORITY_LABELS,
  WORKING_TIME_FILTERS,
  WORKING_TIME_LABELS,
} from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { JobKind, type Facets } from "@/openapi";
import { ChoiceFilter } from "./choice-filter";
import { SaveSearchButton } from "./save-search-button";
import { PayFilter } from "./pay-filter";
import { AllFilters, type FilterGroup } from "./all-filters";
import { listOf } from "@/lib/utils/search";

/** One drawer group, typed by its options so labels and links stay checked, then widened for the drawer. */
function group<T extends string>(
  name: string,
  any: string,
  value: string,
  options: readonly T[],
  label: (v: T) => string,
  link: (values: T[]) => string,
  count: (v: T) => number | undefined,
  multi = false,
): FilterGroup {
  const known = (v: string): v is T => options.some((o) => o === v);
  return {
    name,
    any,
    value,
    multi,
    options,
    label: (v) => (known(v) ? label(v) : any),
    link: (list) => link(listOf(list).filter(known)),
    count: (v) => (known(v) ? count(v) : 0),
  };
}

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
const regionsOf = (countries: string): RegionCode[] =>
  listOf(countries).flatMap((c) => REGION_CODES[c] ?? []);

const countryOf = (code: string) =>
  COUNTRY_FILTERS.find((c) => c.code === code) ?? COUNTRY_FILTERS[0];

/** Jobright's chip row above the list, the filters, a chip for the search words and the result count. */
export function JobFilters(props: {
  kind: JobKind;
  search: RouteSearch<"/jobs">;
  total: number;
  /** A new search or filter is loading, the count shows a spinner until it lands. */
  loading: boolean;
  /** The total stopped counting, more jobs match. */
  capped: boolean;
  /** Counts per chip option, read lazily so the chips render before they arrive. */
  facets: () => Facets;
  link: (over: Partial<RouteSearch<"/jobs">>) => string;
  path: "/jobs" | "/freelance";
  /** The list's filters as a canonical query, the key of a saved search. */
  query: string;
}) {
  const t = useT();
  // A word search the API could not count (no search index) shows no numbers instead of 0 on every option.
  const uncounted = () =>
    props.search.q.trim() !== "" &&
    props.facets().it === 0 &&
    Object.keys(props.facets().country).length === 0 &&
    Object.keys(props.facets().field).length === 0;
  const counted = (n: number) => (uncounted() ? undefined : n);
  const of = (counts: Record<string, number>, value: string) =>
    counted(counts[value] ?? 0);
  const locale = useLocale();
  const count = () => {
    const form = new Intl.PluralRules(locale()).select(props.total);
    return t(COUNT_KEYS[props.kind][form === "one" ? "one" : "other"], {
      n: `${props.total.toLocaleString(locale())}${props.capped ? "+" : ""}`,
    });
  };
  const fieldLabel = (v: (typeof FIELD_FILTERS)[number] | "") =>
    v === "it"
      ? t("FILTER.FIELD_IT")
      : v
        ? t(JOB_FIELD_LABELS[v])
        : t("FILTER.FIELD_ALL");
  // A saved search is named after its filters, as the chips show them.
  const label = () => {
    const s = props.search;
    return [
      s.q,
      names(s.field, FIELD_FILTERS, fieldLabel),
      names(s.country, MARKET_CODES, (c) => t(countryOf(c).key)),
      names(s.region, regionsOf(s.country), (r) => t(REGION_LABELS[r])),
      names(s.contract, CONTRACT_FILTERS, (c) => t(CONTRACT_LABELS[c])),
      s.time && t(WORKING_TIME_LABELS[s.time]),
      names(s.level, SENIORITY_FILTERS, (l) => t(SENIORITY_LABELS[l])),
      s.workplace && t(WORKPLACE_LABELS[s.workplace]),
      s.posted && t(POSTED_LABELS[s.posted]),
      s.pay > 0 &&
        t(
          props.kind === JobKind.freelance
            ? "FILTER.RATE_AT_LEAST"
            : "FILTER.PAY_AT_LEAST",
          {
            amount: s.pay.toLocaleString(locale()),
          },
        ),
    ]
      .filter(Boolean)
      .join(", ");
  };
  return (
    <div class="sticky top-16 z-10 -mx-4 -mt-4 mb-4 flex flex-wrap items-center gap-1 bg-background px-4 pt-4">
      <ChoiceFilter
        value={props.search.field}
        options={FIELD_FILTERS}
        label={fieldLabel}
        multi
        count={(v) =>
          v === "it" ? counted(props.facets().it) : of(props.facets().field, v)
        }
        name={t("FILTER.FIELD")}
        icon="icon-[lucide--code-xml]"
        link={(field) => props.link({ field })}
      />
      <ChoiceFilter
        value={props.search.country}
        options={MARKET_CODES}
        label={(v) => t(countryOf(v).key)}
        name={t("FILTER.COUNTRY")}
        icon="icon-[lucide--globe]"
        optionIcon={(v) => countryOf(v).icon}
        // Regions of countries no longer picked drop out, the pay chip's currency may change with the countries.
        link={(country) =>
          props.link({
            country,
            region: listOf(props.search.region)
              .filter((r) => regionsOf(country).some((c) => c === r))
              .join(","),
            pay: 0,
          })
        }
        count={(c) => of(props.facets().country, c)}
        multi
      />
      <Show when={regionsOf(props.search.country).length > 0}>
        {
          <ChoiceFilter
            value={props.search.region}
            options={regionsOf(props.search.country)}
            multi
            label={(v) => (v ? t(REGION_LABELS[v]) : t("FILTER.ANY_REGION"))}
            name={t("FILTER.REGION")}
            icon="icon-[lucide--map]"
            link={(region) => props.link({ region })}
            count={(v) => of(props.facets().region, v)}
          />
        }
      </Show>
      <PayFilter
        value={props.search.pay}
        facet={() => props.facets().pay}
        link={(pay) => props.link({ pay })}
      />
      <AllFilters
        title={t("FILTER.ALL_FILTERS")}
        closeLabel={t("FILTER.CLOSE")}
        done={t("FILTER.SHOW")}
        reset={{
          href: props.link({
            contract: "",
            time: "",
            level: "",
            workplace: "",
            posted: "",
          }),
          label: t("FILTER.RESET"),
        }}
        groups={[
          ...(props.kind === JobKind.job
            ? [
                group(
                  t("FILTER.CONTRACT"),
                  t("FILTER.ANY_CONTRACT"),
                  props.search.contract,
                  CONTRACT_FILTERS,
                  (v) => t(CONTRACT_LABELS[v]),
                  (v) => props.link({ contract: v.join(",") }),
                  (v) => of(props.facets().contract, v),
                  true,
                ),
                group(
                  t("FILTER.WORKING_TIME"),
                  t("FILTER.ANY_WORKING_TIME"),
                  props.search.time,
                  WORKING_TIME_FILTERS,
                  (v) => t(WORKING_TIME_LABELS[v]),
                  (v) => props.link({ time: v[0] ?? "" }),
                  (v) => of(props.facets().working_time, v),
                ),
              ]
            : []),
          group(
            t("FILTER.SENIORITY"),
            t("FILTER.ANY_SENIORITY"),
            props.search.level,
            SENIORITY_FILTERS,
            (v) => t(SENIORITY_LABELS[v]),
            (v) => props.link({ level: v.join(",") }),
            (v) => of(props.facets().seniority, v),
            true,
          ),
          group(
            t("FILTER.WORKPLACE"),
            t("FILTER.ANY_WORKPLACE"),
            props.search.workplace,
            WORKPLACE_FILTERS,
            (v) => t(WORKPLACE_LABELS[v]),
            (v) => props.link({ workplace: v[0] ?? "" }),
            (v) => of(props.facets().workplace, v),
          ),
          group(
            t("FILTER.POSTED"),
            t("FILTER.ANY_POSTED"),
            props.search.posted,
            POSTED_FILTERS,
            (v) => t(POSTED_LABELS[v]),
            (v) => props.link({ posted: v[0] ?? "" }),
            (v) => of(props.facets().posted, v),
          ),
        ]}
      />
      <Show when={props.search.q}>
        {(q) => (
          <a
            href={props.link({ q: "" })}
            aria-label={t("FILTER.CLEAR_SEARCH")}
            class={cn(buttonVariants({ variant: "chip-active", size: "chip" }))}
          >
            <span class="icon-[lucide--search] size-3.5" aria-hidden="true" />
            {q()}
            <span class="icon-[lucide--x] size-3.5" aria-hidden="true" />
          </a>
        )}
      </Show>
      <SaveSearchButton path={props.path} query={props.query} label={label()} />
      <span
        aria-live="polite"
        class="ml-auto flex items-center gap-1.5 text-[13px] text-muted-foreground"
      >
        <Show when={props.loading}>
          <span
            class="icon-[lucide--loader-circle] size-3.5 animate-spin"
            aria-hidden="true"
          />
        </Show>
        {count()}
      </span>
    </div>
  );
}
