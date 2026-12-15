import { useLocale, useT } from "../../../i18n";

/** Median, a p10 to p90 bar with the middle half highlighted, and the three numbers under it. */
export default function SalaryRange(props: {
  p10: number;
  p25: number;
  median: number;
  p75: number;
  p90: number;
  count: number;
  format: (amount: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const at = (amount: number) =>
    `${((amount - props.p10) / Math.max(1, props.p90 - props.p10)) * 100}%`;
  return (
    <div class="flex flex-col gap-6">
      <div>
        <div class="text-[13px] font-semibold text-muted-foreground uppercase">
          {t("SALARIES.MEDIAN")}
        </div>
        <div class="text-4xl font-bold tracking-tight">
          {props.format(props.median)}
          <span class="ml-2 text-base font-normal text-muted-foreground">
            {t("SALARIES.PER_YEAR")}
          </span>
        </div>
        <div class="mt-1 text-sm text-muted-foreground">
          {t("SALARIES.BASED_ON", { n: props.count.toLocaleString(locale()) })}
        </div>
      </div>
      <div class="relative h-3 rounded-full bg-muted">
        <div
          class="absolute inset-y-0 rounded-full bg-brand"
          style={{
            left: at(props.p25),
            right: `calc(100% - ${at(props.p75)})`,
          }}
        />
        <div
          class="absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full bg-foreground"
          style={{ left: at(props.median) }}
        />
      </div>
      <dl class="grid grid-cols-3 gap-2 text-sm">
        <div>
          <dt class="text-muted-foreground">{t("SALARIES.LOW")}</dt>
          <dd class="font-semibold">{props.format(props.p10)}</dd>
        </div>
        <div class="text-center">
          <dt class="text-muted-foreground">{t("SALARIES.MIDDLE")}</dt>
          <dd class="font-semibold">
            {props.format(props.p25)} {t("PAY.TO")} {props.format(props.p75)}
          </dd>
        </div>
        <div class="text-right">
          <dt class="text-muted-foreground">{t("SALARIES.HIGH")}</dt>
          <dd class="font-semibold">{props.format(props.p90)}</dd>
        </div>
      </dl>
    </div>
  );
}
