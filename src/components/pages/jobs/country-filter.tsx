import { For } from "solid-js";
import { useT } from "@/i18n";
import { toggleVariants } from "@/components/ui/toggle";
import { cn } from "@/lib/utils/cn";
import { COUNTRY_FILTERS } from "@/lib/config/constants";

/** Jobright style filter chips, each a link so the filter lives in the URL. */
export function CountryFilter(props: {
  country: string;
  link: (country: string) => string;
}) {
  const t = useT();
  return (
    <For each={COUNTRY_FILTERS}>
      {(c) => (
        <a
          href={props.link(c.code)}
          class={cn(
            toggleVariants({ variant: "outline", size: "sm" }),
            "bg-card aria-[current=page]:bg-muted",
          )}
          aria-current={props.country === c.code ? "page" : undefined}
        >
          <span class={[c.icon, "h-3 w-4 rounded-xs"]} aria-hidden="true" />
          {t(c.key)}
        </a>
      )}
    </For>
  );
}
