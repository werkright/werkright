import { For } from "solid-js";
import { useLocale } from "@/i18n";
import { ago } from "@/lib/utils/format";
import type { Page } from "@/openapi/model";
import { CompanyTile } from "@/components/elements/job/company-tile";

/** Black band of the newest jobs scrolling past, paused for reduced motion. */
export function JobTicker(props: { jobs: Page }) {
  const locale = useLocale();
  return (
    <section
      class="overflow-hidden bg-tile py-8 text-white lg:py-12"
      aria-hidden="true"
    >
      <div class="flex w-max animate-[marquee_150s_linear_infinite] gap-12 pl-4 motion-reduce:animate-none lg:gap-16 lg:pl-5">
        <For each={[...props.jobs.jobs, ...props.jobs.jobs]}>
          {(job) => (
            <div class="flex items-center gap-2 lg:gap-3">
              <CompanyTile job={job} size="ticker" />
              <div class="w-45 lg:w-auto lg:max-w-180">
                <div class="flex items-center gap-1 text-[11px] leading-4 whitespace-nowrap lg:text-[13px] lg:leading-6">
                  <b class="truncate font-semibold">{job.company}</b>
                  <span class="size-0.5 shrink-0 rounded-full bg-current" />
                  {ago(job.posted_at ?? job.first_seen, locale())}
                </div>
                <div class="truncate text-[13px] leading-4 font-semibold lg:text-lg lg:leading-6 lg:font-medium">
                  {job.title}
                </div>
              </div>
            </div>
          )}
        </For>
      </div>
    </section>
  );
}
