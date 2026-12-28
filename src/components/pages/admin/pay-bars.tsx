import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { ADMIN_PAY_PARTS, COUNTRY_FILTERS } from "@/lib/config/constants";
import type { CountryPay } from "@/openapi";

const total = (row: CountryPay) =>
  Math.max(1, row.stated + row.estimated + row.none);

const country = (code: string) =>
  COUNTRY_FILTERS.find((entry) => entry.code === code);
const percent = (row: CountryPay, n: number) =>
  `${Math.round((n / total(row)) * 100)} %`;

/** Per country how many of the shown jobs state pay, carry our estimate or have neither. */
export function PayBars(props: { rows: CountryPay[] }) {
  const t = useT();
  const locale = useLocale();
  const name = (code: string) => {
    const held = country(code);
    return held ? t(held.key) : code;
  };
  return (
    <ul class="flex flex-col gap-5">
      <For each={props.rows}>
        {(row) => (
          <li>
            <div class="flex items-center justify-between gap-3">
              <span class="flex items-center gap-2.5 font-medium">
                <span
                  class={[country(row.country)?.icon, "h-3.5 w-5 rounded-xs"]}
                  aria-hidden="true"
                />
                {name(row.country)}
              </span>
              <span class="text-[13px] text-muted-foreground tabular-nums">
                {t("ADMIN.N_JOBS", { n: total(row).toLocaleString(locale()) })}
              </span>
            </div>
            <div class="mt-2 flex h-2.5 gap-0.5 overflow-hidden rounded-sm">
              <For each={ADMIN_PAY_PARTS}>
                {(part) => (
                  <span
                    class={part.color}
                    style={{ width: `${(row[part.id] / total(row)) * 100}%` }}
                  />
                )}
              </For>
            </div>
            <div class="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[13px] text-muted-foreground tabular-nums">
              <For each={ADMIN_PAY_PARTS}>
                {(part) => (
                  <span class="flex items-center gap-1.5">
                    <span
                      class={["size-2.5 rounded-xs", part.color]}
                      aria-hidden="true"
                    />
                    {t(part.key)} {row[part.id].toLocaleString(locale())} (
                    {percent(row, row[part.id])})
                  </span>
                )}
              </For>
            </div>
          </li>
        )}
      </For>
    </ul>
  );
}
