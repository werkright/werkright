import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { money } from "@/lib/utils/format";
import type { Page, Salaries } from "@/openapi/model";
import JobCard from "@/components/elements/job/job-card";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { Laurel } from "./laurel";
import { Stat } from "./stat";

/** Mint hero: browser frame of live jobs, display headline, laurels and stats. */
export function HeroSection(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <section class="bg-hero pb-28">
      <Container class="grid items-center gap-12 pt-14 lg:grid-cols-[640px_1fr]">
        <div class="overflow-hidden rounded-2xl bg-card ring-1 ring-foreground">
          <div class="flex h-10 items-center gap-1.5 border-b border-foreground px-4">
            <For each={[0, 1, 2]}>
              {() => <span class="size-2 rounded-full bg-foreground" />}
            </For>
          </div>
          <div class="h-90 overflow-hidden bg-background p-4" inert>
            <div class="flex [zoom:0.62] flex-col gap-3">
              <For each={props.jobs.jobs.slice(0, 3)}>
                {(job) => <JobCard job={job} />}
              </For>
            </div>
          </div>
        </div>
        <div class="order-first lg:order-none">
          <p class="font-display text-[46px] leading-12 font-normal">
            {t("HOME.HERO_TOP")}
          </p>
          <p class="font-display text-[60px] leading-[0.95] font-semibold whitespace-nowrap sm:text-[76px]">
            {t("HOME.HERO_MAIN")}
          </p>
          <p class="mt-5 max-w-lg text-lg leading-6">{t("HOME.HERO_TEXT")}</p>
          <a
            href={href("/jobs")}
            class={cn(buttonVariants({ size: "xl" }), "mt-10 uppercase")}
          >
            {t("HOME.HERO_CTA")}
          </a>
        </div>
      </Container>

      <Container class="mt-24 grid gap-12 lg:grid-cols-2">
        <div>
          <div class="flex flex-wrap gap-x-4 gap-y-3">
            <Laurel
              top={t("HOME.BADGE_OPEN_TOP")}
              main={t("HOME.BADGE_OPEN")}
            />
            <Laurel top={t("HOME.BADGE_EU_TOP")} main={t("HOME.BADGE_EU")} />
            <Laurel
              top={t("HOME.BADGE_FREE_TOP")}
              main={t("HOME.BADGE_FREE")}
            />
          </div>
          <h2 class="mt-16 font-display text-[56px] leading-[1.05] font-bold uppercase">
            {t("HOME.RESULTS")}
          </h2>
        </div>
        <div class="flex flex-col gap-6">
          <Stat
            value={number(props.jobs.total)}
            label={t("HOME.STAT_OPEN")}
            icon="icon-[lucide--briefcase-business]"
          />
          <Stat
            value={number(props.pay.count)}
            label={t("HOME.STAT_PAY")}
            icon="icon-[lucide--badge-euro]"
          />
          <Stat
            value={money(0, "EUR", locale())}
            label={t("HOME.STAT_FREE")}
            icon="icon-[lucide--circle-check]"
          />
        </div>
      </Container>
    </section>
  );
}
