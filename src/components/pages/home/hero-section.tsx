import { PRICE_CURRENCY } from "@/lib/config/constants";
import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import {
  COUNTRY_FILTERS,
  LANDING_KIND_KEYS,
  LANDING_LAURELS,
} from "@/lib/config/constants";
import { money } from "@/lib/utils/format";
import type { Page, Salaries } from "@/openapi";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { HeroFilm } from "./film/hero-film";
import { Connector } from "./connector";
import { Laurel } from "./laurel";
import { Stat } from "./stat";

/** Mint hero with its rounded corner: browser frame of live jobs, display headline, laurels and stats, ending in a speech bubble tail. */
export function HeroSection(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const landing = useLandingKind();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <>
      <section class="rounded-br-[48px] bg-hero py-11 lg:rounded-br-[120px] lg:pt-21 lg:pb-24">
        <Container class="grid items-center gap-11 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[642px_1fr]">
          <HeroFilm jobs={props.jobs} pay={props.pay} />
          <div class="order-first min-w-0 text-center lg:order-0 lg:self-end lg:text-left">
            <h1 class="font-display">
              <span class="block text-4xl leading-[0.9] uppercase lg:text-[46px]/12 lg:normal-case">
                {t("HOME.HERO_TOP")}
              </span>{" "}
              <span class="mt-2 block text-6xl leading-[0.93] font-semibold lg:text-[88px]/20">
                {t("HOME.HERO_MAIN")}
              </span>
            </h1>
            <p class="mx-auto mt-2 text-[13px]/4 lg:mt-4 lg:max-w-lg lg:text-base/5">
              {t("HOME.HERO_TEXT")}
            </p>
            <div class="mt-4 flex flex-wrap justify-center gap-2 lg:mt-21 lg:justify-start">
              <a
                href={href(landing.list())}
                class={cn(
                  buttonVariants({ size: "hero" }),
                  "max-lg:min-w-0 max-lg:px-4",
                )}
              >
                {t("HOME.HERO_CTA")}
              </a>
              <a
                href={href("/salaries")}
                class={cn(
                  buttonVariants({ variant: "framed", size: "hero" }),
                  "min-w-0 px-4 lg:hidden",
                )}
              >
                {t("HOME.F2_CTA")}
              </a>
            </div>
          </div>
        </Container>

        <Container class="mt-11 grid gap-6 lg:mt-24 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[642px_1fr]">
          <div class="relative">
            <div class="flex justify-between max-[350px]:zoom-[0.93] sm:justify-center sm:gap-6 lg:justify-start lg:gap-3 lg:pt-3">
              <For each={LANDING_LAURELS}>
                {(laurel) => (
                  <Laurel top={t(laurel.top)} main={t(laurel.main)} />
                )}
              </For>
            </div>
            <h2 class="mt-11 px-4 text-center font-display text-[32px]/8 font-bold uppercase lg:mt-14.5 lg:max-w-133 lg:px-0 lg:text-left lg:text-[52px]/13">
              {t("HOME.RESULTS")}
            </h2>
            <Connector />
          </div>
          <div class="flex flex-col gap-3 px-4 lg:gap-2 lg:px-0">
            <Stat
              value={number(props.jobs.total)}
              label={t(LANDING_KIND_KEYS[landing.kind()].open)}
              icon="icon-[lucide--briefcase-business]"
            />
            <Stat
              value={number(props.pay.count)}
              label={t(LANDING_KIND_KEYS[landing.kind()].pay)}
              icon="icon-[lucide--banknote]"
            />
            <Stat
              value={money(0, PRICE_CURRENCY, locale())}
              label={t("HOME.STAT_FREE")}
              icon="icon-[lucide--circle-check]"
            />
            <Stat
              value={number(COUNTRY_FILTERS.filter((c) => c.code).length)}
              label={t("HOME.STAT_COUNTRIES")}
              icon="icon-[lucide--globe]"
            />
          </div>
        </Container>
      </section>
      <Container aria-hidden="true">
        <div class="ml-12 h-12 w-24 bg-hero [clip-path:polygon(0_0,100%_0,0_100%)] lg:ml-36.25 lg:h-18 lg:w-39.5" />
      </Container>
    </>
  );
}
