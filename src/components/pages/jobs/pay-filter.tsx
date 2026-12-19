import { Errored, Loading, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import type { PayFacet } from "@/openapi";
import { ChoiceFilter } from "./choice-filter";

/** The pay chip, its steps and currency come with the counts, so it appears once they arrived. */
export function PayFilter(props: {
  value: number;
  facet: () => PayFacet | null | undefined;
  link: (min: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <Show when={props.facet()}>
          {(facet) => {
            const money = (v: string) =>
              new Intl.NumberFormat(locale(), {
                style: "currency",
                currency: facet().currency,
                maximumFractionDigits: 0,
              }).format(Number(v));
            const options = () => facet().steps.map((s) => String(s.min));
            return (
              <ChoiceFilter
                value={options().find((o) => o === String(props.value)) ?? ""}
                options={options()}
                label={(v) =>
                  v
                    ? t(
                        facet().per_day
                          ? "FILTER.RATE_AT_LEAST"
                          : "FILTER.PAY_AT_LEAST",
                        { amount: money(v) },
                      )
                    : t(facet().per_day ? "FILTER.ANY_RATE" : "FILTER.ANY_PAY")
                }
                name={t(facet().per_day ? "FILTER.RATE" : "FILTER.PAY")}
                icon="icon-[lucide--banknote]"
                link={(v) => props.link(Number(v))}
                count={(v) =>
                  facet().steps.find((s) => String(s.min) === v)?.jobs ?? 0
                }
              />
            );
          }}
        </Show>
      </Loading>
    </Errored>
  );
}
