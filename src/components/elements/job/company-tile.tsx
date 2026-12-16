import type { Job } from "@/openapi/model";
import { cn } from "@/lib/utils/cn";
import { companyHue, companyInitials } from "@/lib/utils/company";

const TILE_SIZES = {
  sm: "size-10 rounded-lg",
  lg: "size-18 rounded-lg",
  // Jobright's ticker logos, 36px on phones and 48px from lg.
  ticker: "size-9 rounded-[7px] lg:size-12 lg:rounded-[10px]",
};

/** A generated logo where Jobright shows the real one: initials on a color derived from the name. */
export function CompanyTile(props: {
  job: Job;
  size: keyof typeof TILE_SIZES;
}) {
  const name = () => props.job.company ?? props.job.title;
  return (
    <svg
      viewBox="0 0 100 100"
      class={cn(
        "shrink-0 bg-[light-dark(oklch(0.93_0.06_var(--hue)),oklch(0.33_0.07_var(--hue)))] fill-[light-dark(oklch(0.42_0.14_var(--hue)),oklch(0.86_0.09_var(--hue)))] font-display font-bold",
        TILE_SIZES[props.size],
      )}
      style={{ "--hue": companyHue(name()) }}
      aria-hidden="true"
    >
      <text
        x="50"
        y="50"
        text-anchor="middle"
        dominant-baseline="central"
        font-size="34"
      >
        {companyInitials(name()) || name().charAt(0).toUpperCase()}
      </text>
    </svg>
  );
}
