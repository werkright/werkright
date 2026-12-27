import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { COUNTRY_FILTERS } from "@/lib/config/constants";
import type { CountryPay } from "@/openapi";

/** Per country how many of the shown jobs state pay, carry our estimate or have neither. */
export function PayTable(props: { rows: CountryPay[] }) {
  const t = useT();
  const locale = useLocale();
  const name = (code: string) => {
    const country = COUNTRY_FILTERS.find((entry) => entry.code === code);
    return country ? t(country.key) : code;
  };
  const cell = (row: CountryPay, n: number) =>
    `${n.toLocaleString(locale())} (${Math.round((n / Math.max(1, row.stated + row.estimated + row.none)) * 100)} %)`;
  return (
    <div class="overflow-x-auto">
      <table class="w-full text-sm whitespace-nowrap">
        <thead class="text-left text-[13px] text-muted-foreground">
          <tr>
            <th class="pb-2 font-normal">{t("ADMIN.COUNTRY")}</th>
            <th class="pb-2 pl-4 text-right font-normal">
              {t("ADMIN.STATED")}
            </th>
            <th class="pb-2 pl-4 text-right font-normal">
              {t("ADMIN.ESTIMATED")}
            </th>
            <th class="pb-2 pl-4 text-right font-normal">
              {t("ADMIN.NO_PAY")}
            </th>
          </tr>
        </thead>
        <tbody>
          <For each={props.rows}>
            {(row) => (
              <tr class="border-t border-border tabular-nums">
                <td class="py-2">{name(row.country)}</td>
                <td class="py-2 pl-4 text-right">{cell(row, row.stated)}</td>
                <td class="py-2 pl-4 text-right">{cell(row, row.estimated)}</td>
                <td class="py-2 pl-4 text-right">{cell(row, row.none)}</td>
              </tr>
            )}
          </For>
        </tbody>
      </table>
    </div>
  );
}
