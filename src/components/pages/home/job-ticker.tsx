import { For } from "solid-js";
import { useLocale } from "../../../i18n";
import { ago } from "../../../lib/utils/format";
import type { Page } from "../../../openapi/model";
import { CompanyTile } from "../../elements/job/company-tile";

/** Black band of the newest jobs scrolling past, paused for reduced motion. */
export function JobTicker(props: { jobs: Page }) {
  const locale = useLocale();
  return (
    <section
      class="overflow-hidden bg-black py-9 text-white"
      aria-hidden="true"
    >
      <div class="flex w-max animate-marquee gap-16 motion-reduce:animate-none">
        <For each={[...props.jobs.jobs, ...props.jobs.jobs]}>
          {(job) => (
            <div class="flex items-center gap-3">
              <CompanyTile job={job} size="sm" />
              <div>
                <div class="text-[13px] text-white/70">
                  <b class="text-white">{job.company}</b> ·{" "}
                  {ago(job.posted_at ?? job.first_seen, locale())}
                </div>
                <div class="max-w-80 truncate text-lg">{job.title}</div>
              </div>
            </div>
          )}
        </For>
      </div>
    </section>
  );
}
