import { env } from "virtual:solid-env/client";
import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import type { Page } from "@/openapi/model";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { Container } from "@/components/layout/container";

/** Big count over a marquee of real listings where Jobright shows testimonials, then a dark statement card. */
export function LiveJobsSection(props: { jobs: Page }) {
  const t = useT();
  const locale = useLocale();
  return (
    <section class="pt-6 lg:pt-0">
      <Container class="relative text-center">
        <h2 class="font-display text-[32px] leading-8 font-semibold uppercase lg:text-[64px] lg:leading-16 lg:font-normal">
          <b>{props.jobs.total.toLocaleString(locale())}+</b>
          <br />
          {t("HOME.LIVE_LIGHT")}
          <b>{t("HOME.LIVE_BOLD")}</b>
        </h2>
        <span
          class="absolute top-0 right-4 icon-[lucide--heart] hidden size-32 text-pink-300 lg:block"
          aria-hidden="true"
        />
      </Container>

      <div class="mt-4 overflow-hidden lg:mt-16" aria-hidden="true">
        <div class="flex w-max animate-[marquee_60s_linear_infinite] gap-4 motion-reduce:animate-none">
          <For each={[...props.jobs.jobs, ...props.jobs.jobs]}>
            {(job) => (
              <div class="flex h-50 w-80 flex-col rounded-tr-[40px] rounded-br-[40px] rounded-bl-[40px] bg-card p-4 shadow-[inset_0_0_0_0.5px_var(--color-foreground)] lg:h-82 lg:w-87 lg:p-6">
                <span class="icon-[lucide--briefcase] size-5 lg:size-6" />
                <div class="mt-2 line-clamp-3 text-sm leading-5 lg:mt-2 lg:line-clamp-5 lg:text-lg lg:leading-6 lg:font-light">
                  {job.title}
                </div>
                <div class="mt-auto flex items-center gap-2">
                  <CompanyTile job={job} size="sm" />
                  <div class="min-w-0 text-[13px] leading-4 lg:text-sm lg:leading-5">
                    <div class="truncate font-semibold">{job.company}</div>
                    <div class="truncate font-light">
                      {job.locations[0] ?? job.workplace}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </For>
        </div>
      </div>

      <Container class="mt-16">
        <div class="flex flex-col gap-4 rounded-tr-[32px] rounded-br-[32px] rounded-bl-[32px] bg-tile p-4 text-white lg:h-60 lg:flex-row lg:gap-8 lg:rounded-tr-[48px] lg:rounded-br-[48px] lg:rounded-bl-[48px] lg:p-10">
          <div class="flex shrink-0 flex-col gap-2 lg:w-60 lg:items-center lg:justify-center lg:text-center">
            <span class="grid size-12 place-items-center rounded-full bg-brand font-display text-2xl font-bold text-brand-foreground lg:size-18 lg:text-4xl">
              {env.VITE_APP_NAME.charAt(0)}
            </span>
            <div class="text-base font-semibold">{env.VITE_APP_NAME}</div>
            <div class="text-xs text-white/70">{t("HOME.STATEMENT_ROLE")}</div>
          </div>
          <p class="flex items-center text-base leading-6 font-light text-white/90 lg:border-l lg:border-white/30 lg:py-7 lg:pl-7 lg:text-xl lg:leading-7">
            {t("HOME.STATEMENT", { app: env.VITE_APP_NAME })}
          </p>
        </div>
      </Container>
    </section>
  );
}
