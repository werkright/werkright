import { useLocale, useT } from "@/i18n";
import type { Page, Salaries } from "@/openapi/model";
import { Container } from "@/components/layout/container";

export function HubSection(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <Container as="section" class="py-24">
      <h2 class="font-display text-[44px] leading-tight uppercase">
        {t("HOME.HUB_LIGHT")}
        <b>{t("HOME.HUB_BOLD")}</b>
      </h2>
      <div class="mt-10 flex items-end gap-6">
        <span
          class="icon-[lucide--briefcase-business] hidden size-24 shrink-0 sm:block"
          aria-hidden="true"
        />
        <dl class="flex flex-1 flex-col">
          <HubRow
            label={t("HOME.HUB_TOTAL")}
            value={`${number(props.jobs.total)}+`}
          />
          <div class="border-t border-foreground" />
          <HubRow
            label={t("HOME.HUB_PAY")}
            value={`${number(props.pay.count)}+`}
          />
        </dl>
      </div>
    </Container>
  );
}

function HubRow(props: { label: string; value: string }) {
  return (
    <div class="flex items-baseline justify-between gap-6 py-4">
      <dt class="font-display text-2xl">{props.label}</dt>
      <dd class="font-display text-[56px] leading-none font-bold sm:text-[64px]">
        {props.value}
      </dd>
    </div>
  );
}
