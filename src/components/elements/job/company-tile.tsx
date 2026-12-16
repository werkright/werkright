import type { Job } from "@/openapi/model";
import { cn } from "@/lib/utils/cn";
import { companyHue, companyInitials } from "@/lib/utils/company";

const TILE_SIZES = {
  sm: "size-10 text-sm",
  lg: "size-18 text-2xl",
  // Jobright's ticker logos, 36px on phones and 48px from lg.
  ticker:
    "size-9 rounded-[7px] text-xs lg:size-12 lg:rounded-[10px] lg:text-sm",
};

/** A generated logo where Jobright shows the real one: initials on a color derived from the name. */
export function CompanyTile(props: {
  job: Job;
  size: keyof typeof TILE_SIZES;
}) {
  const name = () => props.job.company ?? props.job.title;
  return (
    <div
      class={cn(
        "grid shrink-0 place-items-center rounded-lg bg-[light-dark(oklch(0.93_0.06_var(--hue)),oklch(0.33_0.07_var(--hue)))] font-display font-bold text-[light-dark(oklch(0.42_0.14_var(--hue)),oklch(0.86_0.09_var(--hue)))]",
        TILE_SIZES[props.size],
      )}
      style={{ "--hue": companyHue(name()) }}
      aria-hidden="true"
    >
      {companyInitials(name()) || name().charAt(0).toUpperCase()}
    </div>
  );
}
