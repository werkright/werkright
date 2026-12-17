import { Show } from "solid-js";
import type { Job } from "@/openapi";
import { PROVIDER_LOGOS } from "@/lib/config/provider-logos";
import { cn } from "@/lib/utils/cn";

const TILE_SIZES = {
  sm: "size-10 rounded-lg p-1.5",
  lg: "size-18 rounded-lg p-3",
  // Jobright's ticker logos, 36px on phones and 48px from lg.
  ticker: "size-9 rounded-[7px] p-1.5 lg:size-12 lg:rounded-[10px] lg:p-2",
};

/** Where Jobright shows the company logo: the logo of the board or ATS the job comes from, until sources give company logos. */
export function CompanyTile(props: {
  job: Job;
  size: keyof typeof TILE_SIZES;
}) {
  return (
    <div
      class={cn(
        "grid shrink-0 place-items-center bg-card ring-1 ring-border ring-inset",
        TILE_SIZES[props.size],
      )}
    >
      <Show
        when={PROVIDER_LOGOS[props.job.source]}
        fallback={
          <span
            class="icon-[lucide--building-2] size-1/2 text-muted-foreground"
            aria-hidden="true"
          />
        }
      >
        {(src) => <img src={src()} alt="" class="size-full object-contain" />}
      </Show>
    </div>
  );
}
