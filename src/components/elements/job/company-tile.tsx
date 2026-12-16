import type { Job } from "@/openapi";
import { cn } from "@/lib/utils/cn";

const TILE_SIZES = {
  sm: "size-10 rounded-lg",
  lg: "size-18 rounded-lg",
  // Jobright's ticker logos, 36px on phones and 48px from lg.
  ticker: "size-9 rounded-[7px] lg:size-12 lg:rounded-[10px]",
};

/** The company logo where Jobright shows it, the API generates one from the name when the source has none. */
export function CompanyTile(props: {
  job: Job;
  size: keyof typeof TILE_SIZES;
}) {
  return (
    <img
      src={props.job.logo}
      alt=""
      class={cn("shrink-0", TILE_SIZES[props.size])}
    />
  );
}
