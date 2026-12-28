import { For, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { money } from "@/lib/utils/format";
import type { Figure } from "@/openapi";

type Row = { name: string; href?: string; currency: string; pay: Figure };

/** Pay by one thing a row, each with the number of ads behind it. */
export function PayTable(props: { head: string; rows: Row[] }) {
  const t = useT();
  const locale = useLocale();
  const amount = (value: number, row: Row) =>
    money(Math.round(value), row.currency, locale());
  return (
    <table class="w-full text-left text-sm/5.5 tabular-nums">
      <thead class="text-xs text-muted-foreground">
        <tr>
          <th scope="col" class="pb-2 font-medium">
            {props.head}
          </th>
          <th scope="col" class="pb-2 pl-3 text-right font-medium">
            {t("OCCUPATION.MEDIAN")}
          </th>
          <th
            scope="col"
            class="pb-2 pl-3 text-right font-medium max-sm:hidden"
          >
            {t("OCCUPATION.RANGE")}
          </th>
          <th scope="col" class="pb-2 pl-3 text-right font-medium">
            {t("OCCUPATION.ADS")}
          </th>
        </tr>
      </thead>
      <tbody>
        <For each={props.rows}>
          {(row) => (
            <tr class="border-t">
              <th scope="row" class="py-2 font-medium">
                <Show when={row.href} fallback={row.name}>
                  {(link) => (
                    <a class="underline-offset-2 hover:underline" href={link()}>
                      {row.name}
                    </a>
                  )}
                </Show>
              </th>
              <td class="py-2 pl-3 text-right font-semibold">
                {amount(row.pay.range.median, row)}
              </td>
              <td class="py-2 pl-3 text-right text-muted-foreground max-sm:hidden">
                {amount(row.pay.range.p25, row)} {t("PAY.TO")}{" "}
                {amount(row.pay.range.p75, row)}
              </td>
              <td class="py-2 pl-3 text-right text-muted-foreground">
                {row.pay.ads.toLocaleString(locale())}
              </td>
            </tr>
          )}
        </For>
      </tbody>
    </table>
  );
}
