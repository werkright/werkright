import { useLocale, useT } from "@/i18n";
import type { Day } from "@/openapi";
import { DaysChart } from "./days-chart";

/** New jobs per day, what closed is in the tooltip. */
export function NewJobsChart(props: { days: Day[] }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const bars = () =>
    props.days.map((day) => ({
      day: day.day,
      value: day.new,
      text: t("ADMIN.DAY", {
        new: number(day.new),
        closed: number(day.closed),
      }),
    }));
  return <DaysChart days={bars()} />;
}
