import type { Job } from "@/openapi";
import { cn } from "@/lib/utils/cn";
import { ProviderLogo } from "./provider-logo";

const TILE_SIZES = {
  sm: "size-10 rounded-lg p-1.5",
  lg: "size-18 rounded-lg p-3",
  // Jobright's ticker logos, 36px on phones and 48px from lg.
  ticker: "size-9 rounded-[7px] p-1.5 lg:size-12 lg:rounded-[10px] lg:p-2",
};

/** The employer's logo, or the logo of the board or ATS the job comes from where we have none. */
export function CompanyTile(props: {
  /** A job, or what an application without one knows. */
  job: Pick<Job, "source" | "logo">;
  size: keyof typeof TILE_SIZES;
}) {
  return (
    <div
      class={cn(
        "flex shrink-0 items-center justify-center overflow-hidden bg-white ring-1 ring-border ring-inset",
        TILE_SIZES[props.size],
      )}
    >
      <ProviderLogo
        source={props.job.source}
        logo={props.job.logo}
        class="size-full object-contain"
      />
    </div>
  );
}
