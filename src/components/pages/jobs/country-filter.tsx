import { For } from "solid-js";
import { useT } from "../../../i18n";
import { COUNTRY_FILTERS } from "../../../lib/config/constants";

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
          class="inline-flex h-8 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] ring-1 ring-foreground/10 hover:bg-muted aria-[current=page]:bg-brand/15 aria-[current=page]:ring-brand/60"
          aria-current={props.country === c.code ? "page" : undefined}
        >
          <span class={[c.icon, "h-3 w-4 rounded-xs"]} aria-hidden="true" />
          {t(c.key)}
        </a>
      )}
    </For>
  );
}
