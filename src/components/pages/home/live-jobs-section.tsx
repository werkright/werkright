import { env } from "virtual:solid-env/client";
import { For } from "solid-js";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { LANDING_KIND_KEYS } from "@/lib/config/constants";
import { jobParam, jobPath } from "@/lib/utils/slug";
import type { Page } from "@/openapi";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { Container } from "@/components/layout/container";
import { BrandGlyph } from "@/components/elements/brand/logo-mark";
import { PixelHeart } from "./art";

/** Big count over a marquee of real listings where Jobright shows testimonials, then a dark statement card. */
export function LiveJobsSection(props: { jobs: Page }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const landing = useLandingKind();
  return (
    <section class="pt-6 lg:pt-0">
      <Container class="relative text-center">
        <h2 class="font-display text-[32px]/8 font-semibold uppercase lg:text-[64px]/16 lg:font-normal">
          <b>{props.jobs.total.toLocaleString(locale())}</b>
          <br />
          {t(LANDING_KIND_KEYS[landing.kind()].live)}
          <b>{t("HOME.LIVE_BOLD")}</b>
        </h2>
        <PixelHeart class="absolute -top-2 right-5 hidden w-29 rotate-12 xl:block" />
      </Container>

      <div class="mt-4 overflow-hidden lg:mt-16">
        <div class="flex w-max animate-[marquee_60s_linear_infinite] gap-4 focus-within:paused hover:paused motion-reduce:animate-none">
          <For each={[...props.jobs.jobs, ...props.jobs.jobs]}>
            {(job, i) => (
              <a
                href={href(jobPath(job), { id: jobParam(job) })}
                aria-hidden={i() < props.jobs.jobs.length ? undefined : "true"}
                tabindex={i() < props.jobs.jobs.length ? undefined : -1}
                class="flex h-50 w-80 flex-col rounded-r-[40px] rounded-bl-[40px] bg-card p-4 shadow-[inset_0_0_0_0.5px_var(--color-foreground)] lg:h-82 lg:w-87 lg:p-6"
              >
                <span class="icon-[lucide--briefcase] size-5 lg:size-6" />
                <div class="mt-2 line-clamp-3 text-sm/5 wrap-anywhere hyphens-auto lg:mt-2 lg:line-clamp-5 lg:text-lg/6 lg:font-light">
                  {job.title}
                </div>
                <div class="mt-auto flex items-center gap-2">
                  <CompanyTile job={job} size="sm" />
                  <div class="min-w-0 text-[13px]/4 lg:text-sm/5">
                    <div class="truncate font-semibold">{job.company}</div>
                    <div class="truncate font-light">
                      {job.locations[0] ?? job.workplace}
                    </div>
                  </div>
                </div>
              </a>
            )}
          </For>
        </div>
      </div>

      <Container class="mt-16">
        <div class="flex flex-col gap-4 rounded-r-4xl rounded-bl-4xl bg-tile p-4 text-white lg:h-60 lg:flex-row lg:gap-8 lg:rounded-r-[48px] lg:rounded-bl-[48px] lg:p-10">
          <div class="flex shrink-0 flex-col gap-2 lg:w-60 lg:items-center lg:justify-center lg:text-center">
            <span class="grid size-12 place-items-center rounded-full bg-brand text-brand-foreground lg:size-18">
              <BrandGlyph class="size-10 lg:size-15" />
            </span>
            <div class="text-base font-semibold">{env.VITE_APP_NAME}</div>
            <div class="text-xs text-white/70">{t("HOME.STATEMENT_ROLE")}</div>
          </div>
          <p class="flex items-center text-base/6 font-light text-white/90 lg:border-l lg:border-white/30 lg:py-7 lg:pl-7 lg:text-xl/7">
            {t("HOME.STATEMENT", { app: env.VITE_APP_NAME })}
          </p>
        </div>
      </Container>
    </section>
  );
}
