import { Errored, Loading, Show } from "solid-js";
import { useLocale } from "@/i18n";

/** How many jobs a chip option gives, loaded on its own so a slow count never holds up the list. Nothing when the count is unknown (a word search). */
export function FacetCount(props: { n: () => number | undefined }) {
  const locale = useLocale();
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <Show when={props.n() !== undefined}>
          <span
            data-empty={props.n() === 0 ? "" : undefined}
            class="text-xs text-muted-foreground tabular-nums"
          >
            {(props.n() ?? 0).toLocaleString(locale())}
          </span>
        </Show>
      </Loading>
    </Errored>
  );
}
