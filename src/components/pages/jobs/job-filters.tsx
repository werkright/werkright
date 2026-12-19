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

function isRegion(code: string): code is RegionCode {
  return Object.hasOwn(REGION_LABELS, code);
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
      s.field === "all" ? t("FILTER.FIELD_ALL") : t("FILTER.FIELD_IT"),
      s.country && t(countryOf(s.country).key),
      region && t(REGION_LABELS[region]),
      s.contract && t(CONTRACT_LABELS[s.contract]),
      s.time && t(WORKING_TIME_LABELS[s.time]),
      s.level && t(SENIORITY_LABELS[s.level]),
      s.workplace && t(WORKPLACE_LABELS[s.workplace]),
      s.posted && t(POSTED_LABELS[s.posted]),
    ]
      .filter(Boolean)
      .join(", ");
  };
  return (
    <div class="sticky top-16 z-10 -mx-4 -mt-4 mb-4 flex flex-wrap items-center gap-1 bg-background px-4 pt-4">
      <ChoiceFilter
        value={props.search.field}
        options={FIELD_FILTERS}
        label={(v) => (v ? t("FILTER.FIELD_ALL") : t("FILTER.FIELD_IT"))}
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
        link={(code) => props.link({ country: code, region: "" })}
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
      <Show when={props.kind === JobKind.job}>
        <ChoiceFilter
          value={props.search.contract}
          options={CONTRACT_FILTERS}
          label={(v) => (v ? t(CONTRACT_LABELS[v]) : t("FILTER.ANY_CONTRACT"))}
          name={t("FILTER.CONTRACT")}
          icon="icon-[lucide--file-signature]"
          link={(contract) => props.link({ contract })}
          count={(v) => props.facets().contract[v] ?? 0}
        />
        <ChoiceFilter
          value={props.search.time}
          options={WORKING_TIME_FILTERS}
          label={(v) =>
            v ? t(WORKING_TIME_LABELS[v]) : t("FILTER.ANY_WORKING_TIME")
          }
          name={t("FILTER.WORKING_TIME")}
          icon="icon-[lucide--clock]"
          link={(time) => props.link({ time })}
          count={(v) => props.facets().working_time[v] ?? 0}
        />
      </Show>
      <ChoiceFilter
        value={props.search.level}
        options={SENIORITY_FILTERS}
        label={(v) => (v ? t(SENIORITY_LABELS[v]) : t("FILTER.ANY_SENIORITY"))}
        name={t("FILTER.SENIORITY")}
        icon="icon-[lucide--signal]"
        link={(level) => props.link({ level })}
        count={(v) => props.facets().seniority[v] ?? 0}
      />
      <ChoiceFilter
        value={props.search.workplace}
        options={WORKPLACE_FILTERS}
        label={(v) => (v ? t(WORKPLACE_LABELS[v]) : t("FILTER.ANY_WORKPLACE"))}
        name={t("FILTER.WORKPLACE")}
        icon="icon-[lucide--house]"
        link={(workplace) => props.link({ workplace })}
        count={(v) => props.facets().workplace[v] ?? 0}
      />
      <ChoiceFilter
        value={props.search.posted}
        options={POSTED_FILTERS}
        label={(v) => (v ? t(POSTED_LABELS[v]) : t("FILTER.ANY_POSTED"))}
        name={t("FILTER.POSTED")}
        icon="icon-[lucide--calendar]"
        link={(posted) => props.link({ posted })}
        count={(v) => props.facets().posted[v] ?? 0}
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
