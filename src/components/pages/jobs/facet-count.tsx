import { Errored, Loading } from "solid-js";
import { useLocale } from "@/i18n";

/** How many jobs a chip option gives, loaded on its own so a slow count never holds up the list. */
export function FacetCount(props: { n: () => number }) {
  const locale = useLocale();
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <span
          data-empty={props.n() === 0 ? "" : undefined}
          class="text-xs text-muted-foreground tabular-nums"
        >
          {props.n().toLocaleString(locale())}
        </span>
      </Loading>
    </Errored>
  );
}
