import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { buttonVariants } from "@/components/ui/button";
import { COUNT_KEYS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { JobKind, type ContractKind } from "@/openapi";
import { ContractFilter } from "./contract-filter";
import { CountryFilter } from "./country-filter";

/** Jobright's chip row above the list, the filters, a chip for the search words and the result count. */
export function JobFilters(props: {
  kind: JobKind;
  q: string;
  country: string;
  contract: ContractKind | "";
  total: number;
  link: (over: {
    q?: string;
    country?: string;
    contract?: ContractKind | "";
  }) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const count = () => {
    const form = new Intl.PluralRules(locale()).select(props.total);
    return t(COUNT_KEYS[props.kind][form === "one" ? "one" : "other"], {
      n: props.total.toLocaleString(locale()),
    });
  };
  return (
    <div class="sticky top-16 z-10 -mx-4 -mt-4 mb-4 flex flex-wrap items-center gap-1 bg-background px-4 pt-4">
      <CountryFilter
        country={props.country}
        link={(country) => props.link({ country })}
      />
      <Show when={props.kind === JobKind.job}>
        <ContractFilter
          contract={props.contract}
          link={(contract) => props.link({ contract })}
        />
      </Show>
      <Show when={props.q}>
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
      <span class="ml-auto text-[13px] text-muted-foreground">{count()}</span>
    </div>
  );
}
