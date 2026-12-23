import { useLocale, useT } from "@/i18n";
import type { JobKind, Percentiles } from "@/openapi";
import { SALARY_KIND_KEYS } from "@/lib/config/constants";

/** Median, a p10 to p90 bar with the middle half highlighted, and the three numbers under it. */
export default function SalaryRange(props: {
  kind: JobKind;
  range: Percentiles;
  count: number;
  format: (amount: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const keys = () => SALARY_KIND_KEYS[props.kind];
  const at = (amount: number) =>
    `${((amount - props.range.p10) / Math.max(1, props.range.p90 - props.range.p10)) * 100}%`;
  return (
    <div class="flex flex-col gap-6">
      <div>
        <div class="text-[13px] font-semibold text-muted-foreground uppercase">
          {t(keys().median)}
        </div>
        <div class="text-4xl font-bold tracking-tight">
          {props.format(props.range.median)}
          <span class="ml-2 text-base font-normal text-muted-foreground">
            {t(keys().per)}
          </span>
        </div>
        <div class="mt-1 text-sm text-muted-foreground">
          {t(keys().basedOn, { n: props.count.toLocaleString(locale()) })}
        </div>
      </div>
      <div class="relative h-3 rounded-full bg-muted">
        <div
          class="absolute inset-y-0 rounded-full bg-brand"
          style={{
            left: at(props.range.p25),
            right: `calc(100% - ${at(props.range.p75)})`,
          }}
        />
        <div
          class="absolute -inset-y-1 w-1 -translate-x-1/2 rounded-full bg-foreground"
          style={{ left: at(props.range.median) }}
        />
      </div>
      <dl class="grid gap-2 text-sm sm:grid-cols-3">
        <div class="max-sm:flex max-sm:justify-between max-sm:gap-3">
          <dt class="text-muted-foreground">{t("SALARIES.LOW")}</dt>
          <dd class="font-semibold max-sm:text-right">
            {props.format(props.range.p10)}
          </dd>
        </div>
        <div class="max-sm:flex max-sm:justify-between max-sm:gap-3 sm:text-center">
          <dt class="text-muted-foreground">{t("SALARIES.MIDDLE")}</dt>
          <dd class="font-semibold max-sm:text-right">
            {props.format(props.range.p25)} {t("PAY.TO")}{" "}
            {props.format(props.range.p75)}
          </dd>
        </div>
        <div class="max-sm:flex max-sm:justify-between max-sm:gap-3 sm:text-right">
          <dt class="text-muted-foreground">{t("SALARIES.HIGH")}</dt>
          <dd class="font-semibold max-sm:text-right">
            {props.format(props.range.p90)}
          </dd>
        </div>
      </dl>
    </div>
  );
}
