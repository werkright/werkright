import { useLocale, useT } from "@/i18n";
import type { Page, Salaries } from "@/openapi/model";
import { Container } from "@/components/layout/container";

/** The speech bubble tail under the hero, then the two big job numbers. */
export function HubSection(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <>
      <Container aria-hidden="true">
        <div class="ml-12 h-12 w-24 bg-hero [clip-path:polygon(0_0,100%_0,0_100%)] lg:ml-[145px] lg:h-18 lg:w-[158px]" />
      </Container>
      <Container
        as="section"
        class="grid grid-cols-[56px_1fr] gap-x-4 pt-3 pb-6 lg:block lg:pt-6 lg:pb-19"
      >
        <span
          class="row-span-2 icon-[lucide--briefcase-business] size-14 self-center lg:hidden"
          aria-hidden="true"
        />
        <h2 class="font-display text-2xl leading-7 uppercase lg:text-[44px] lg:leading-12">
          {t("HOME.HUB_LIGHT")}
          <b>{t("HOME.HUB_BOLD")}</b>
        </h2>
        <div class="mt-3 flex items-end gap-6 lg:mt-10">
          <span
            class="icon-[lucide--briefcase-business] hidden size-24 shrink-0 lg:block"
            aria-hidden="true"
          />
          <dl class="flex flex-1 flex-col">
            <HubRow
              label={t("HOME.HUB_TOTAL")}
              value={`${number(props.jobs.total)}+`}
              class="pb-2 lg:pt-4 lg:pb-4"
            />
            <div class="border-t border-foreground" />
            <HubRow
              label={t("HOME.HUB_PAY")}
              value={`${number(props.pay.count)}+`}
              class="pt-2 lg:pt-3"
            />
          </dl>
        </div>
      </Container>
    </>
  );
}

function HubRow(props: { label: string; value: string; class: string }) {
  return (
    <div
      class={[
        "flex flex-col lg:grid lg:grid-cols-[1fr_512px] lg:items-center",
        props.class,
      ]}
    >
      <dt class="font-display text-[13px] leading-4 lg:col-start-2 lg:row-start-1 lg:text-2xl lg:leading-6">
        {props.label}
      </dt>
      <dd class="font-display text-2xl leading-6 font-bold lg:col-start-2 lg:row-start-1 lg:text-right lg:text-6xl lg:leading-15">
        {props.value}
      </dd>
    </div>
  );
}
