import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import type { VisitDay } from "@/openapi";
import { DaysChart } from "./days-chart";

/** Visitors per day as Cloudflare counts them, the opened pages are in the tooltip. */
export function VisitsChart(props: { visits: VisitDay[] }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const bars = () =>
    props.visits.map((day) => ({
      day: day.day,
      value: day.visitors,
      text: t("ADMIN.VISIT_DAY", {
        n: number(day.visitors),
        pages: number(day.pages),
      }),
    }));
  return (
    <Show
      when={bars().length > 0}
      fallback={<p class="text-muted-foreground">{t("ADMIN.NO_VISITS")}</p>}
    >
      <DaysChart days={bars()} />
    </Show>
  );
}
