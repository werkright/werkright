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

function isRegion(code: string): code is RegionCode {
  return Object.hasOwn(REGION_LABELS, code);
}

/** One drawer group, typed by its options so labels and links stay checked, then widened for the drawer. */
function group<T extends string>(
  name: string,
  any: string,
  value: T | "",
  options: readonly T[],
  label: (v: T) => string,
  link: (v: T | "") => string,
  count: (v: T) => number,
): FilterGroup {
  const known = (v: string): v is T => options.some((o) => o === v);
  return {
    name,
    any,
    value,
    options,
    label: (v) => (known(v) ? label(v) : any),
    link: (v) => link(known(v) ? v : ""),
    count: (v) => (known(v) ? count(v) : 0),
  };
}

/** A region code from the URL, empty when it names none the chip knows. */
const regionOf = (code: string): RegionCode | "" =>
  isRegion(code) ? code : "";

const countryOf = (code: string) =>
  COUNTRY_FILTERS.find((c) => c.code === code) ?? COUNTRY_FILTERS[0];

/** Jobright's chip row above the list, the filters, a chip for the search words and the result count. */
export function JobFilters(props: {
  kind: JobKind;
  search: RouteSearch<"/jobs">;
  total: number;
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
  const locale = useLocale();
  const count = () => {
    const form = new Intl.PluralRules(locale()).select(props.total);
    return t(COUNT_KEYS[props.kind][form === "one" ? "one" : "other"], {
      n: `${props.total.toLocaleString(locale())}${props.capped ? "+" : ""}`,
    });
  };
  // A saved search is named after its filters, as the chips show them.
  const label = () => {
    const s = props.search;
    const region = regionOf(s.region);
    return [
      s.q,
      s.field === "it"
        ? t("FILTER.FIELD_IT")
        : s.field && t(JOB_FIELD_LABELS[s.field]),
      s.country && t(countryOf(s.country).key),
      region && t(REGION_LABELS[region]),
      s.contract && t(CONTRACT_LABELS[s.contract]),
      s.time && t(WORKING_TIME_LABELS[s.time]),
      s.level && t(SENIORITY_LABELS[s.level]),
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
        label={(v) =>
          v === "it"
            ? t("FILTER.FIELD_IT")
            : v
              ? t(JOB_FIELD_LABELS[v])
              : t("FILTER.FIELD_ALL")
        }
        count={(v) =>
          v === "it" ? props.facets().it : (props.facets().field[v] ?? 0)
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
        link={(code) => props.link({ country: code, region: "", pay: 0 })}
        count={(c) => props.facets().country[c] ?? 0}
      />
      <Show when={REGION_CODES[props.search.country]}>
        {(codes) => (
          <ChoiceFilter
            value={regionOf(props.search.region)}
            options={codes()}
            label={(v) => (v ? t(REGION_LABELS[v]) : t("FILTER.ANY_REGION"))}
            name={t("FILTER.REGION")}
            icon="icon-[lucide--map]"
            link={(region) => props.link({ region })}
            count={(v) => props.facets().region[v] ?? 0}
          />
        )}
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
                  (contract) => props.link({ contract }),
                  (v) => props.facets().contract[v] ?? 0,
                ),
                group(
                  t("FILTER.WORKING_TIME"),
                  t("FILTER.ANY_WORKING_TIME"),
                  props.search.time,
                  WORKING_TIME_FILTERS,
                  (v) => t(WORKING_TIME_LABELS[v]),
                  (time) => props.link({ time }),
                  (v) => props.facets().working_time[v] ?? 0,
                ),
              ]
            : []),
          group(
            t("FILTER.SENIORITY"),
            t("FILTER.ANY_SENIORITY"),
            props.search.level,
            SENIORITY_FILTERS,
            (v) => t(SENIORITY_LABELS[v]),
            (level) => props.link({ level }),
            (v) => props.facets().seniority[v] ?? 0,
          ),
          group(
            t("FILTER.WORKPLACE"),
            t("FILTER.ANY_WORKPLACE"),
            props.search.workplace,
            WORKPLACE_FILTERS,
            (v) => t(WORKPLACE_LABELS[v]),
            (workplace) => props.link({ workplace }),
            (v) => props.facets().workplace[v] ?? 0,
          ),
          group(
            t("FILTER.POSTED"),
            t("FILTER.ANY_POSTED"),
            props.search.posted,
            POSTED_FILTERS,
            (v) => t(POSTED_LABELS[v]),
            (posted) => props.link({ posted }),
            (v) => props.facets().posted[v] ?? 0,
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
      <span class="ml-auto text-[13px] text-muted-foreground">{count()}</span>
    </div>
  );
}
