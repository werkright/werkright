import { For, Show, createMemo } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getOccupations } from "@/lib/api/queries";
import { OCCUPATION_GROUPS } from "@/lib/config/constants";
import { occupationById, payCountryByCode } from "@/lib/config/occupations";
import { money } from "@/lib/utils/format";
import { Card } from "@/components/ui/card";

/** Every occupation with a pay page in the chosen country, with its median. */
export function OccupationOverview(props: { country: string }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const place = () => payCountryByCode(props.country);
  const list = createMemo(() => getOccupations(props.country));
  const groups = () =>
    OCCUPATION_GROUPS.map((group) => ({
      key: group.key,
      rows: list().occupations.flatMap((row) => {
        const occupation = row.group === group.id && occupationById(row.id);
        return occupation ? [{ occupation, pay: row.pay }] : [];
      }),
    })).filter((group) => group.rows.length > 0);
  return (
    <Show when={place()}>
      {(country) => (
        <Card variant="flat" class="mt-4 gap-6 p-6">
          <h2 class="text-lg/6 font-bold">
            {t("OCCUPATION.ALL", { place: t(country().place) })}
          </h2>
          <div class="gap-x-10 md:columns-2">
            <For each={groups()}>
              {(group) => (
                <section class="mb-6 break-inside-avoid">
                  <h3 class="mb-1 text-[13px] font-semibold text-muted-foreground uppercase">
                    {t(group.key)}
                  </h3>
                  <ul>
                    <For each={group.rows}>
                      {(row) => (
                        <li class="flex justify-between gap-3 border-b py-1.5 text-sm/5.5">
                          <a
                            class="underline-offset-2 hover:underline"
                            href={href("/salaries/:occupation/:country", {
                              occupation: row.occupation.slug[locale()],
                              country: country().slug[locale()],
                            })}
                          >
                            {row.occupation.name[locale()]}
                          </a>
                          <span class="font-semibold tabular-nums">
                            {money(
                              Math.round(row.pay.range.median),
                              list().currency,
                              locale(),
                            )}
                          </span>
                        </li>
                      )}
                    </For>
                  </ul>
                </section>
              )}
            </For>
          </div>
        </Card>
      )}
    </Show>
  );
}
