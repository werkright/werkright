import { For } from "solid-js";
import type { Page } from "@/openapi/model";
import JobCard from "@/components/elements/job/job-card";

/** Jobright's hero browser window, three dots over a live job list where Jobright plays its video. */
export function BrowserFrame(props: { jobs: Page }) {
  return (
    <div class="overflow-hidden rounded-2xl border border-foreground bg-card">
      <div class="flex h-10 items-center gap-1 border-b border-foreground px-4">
        <For each={[0, 1, 2]}>
          {() => <span class="size-2 rounded-full bg-foreground" />}
        </For>
      </div>
      <div class="h-48 overflow-hidden bg-background p-2 lg:h-90 lg:p-4" inert>
        <div class="flex [zoom:0.33] flex-col gap-3 lg:[zoom:0.62]">
          <For each={props.jobs.jobs.slice(0, 3)}>
            {(job) => <JobCard job={job} />}
          </For>
        </div>
      </div>
    </div>
  );
}
