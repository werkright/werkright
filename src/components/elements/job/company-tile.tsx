import type { Job } from "@/openapi/model";
import { companyHue, companyInitials } from "@/lib/utils/company";

/** A generated logo where Jobright shows the real one: initials on a color derived from the name. */
export function CompanyTile(props: { job: Job; size: "sm" | "lg" }) {
  const name = () => props.job.company ?? props.job.title;
  return (
    <div
      class={[
        "grid shrink-0 place-items-center rounded-lg bg-[light-dark(oklch(0.93_0.06_var(--hue)),oklch(0.33_0.07_var(--hue)))] font-display font-bold text-[light-dark(oklch(0.42_0.14_var(--hue)),oklch(0.86_0.09_var(--hue)))]",
        props.size === "lg" ? "size-18 text-2xl" : "size-10 text-sm",
      ]}
      style={{ "--hue": companyHue(name()) }}
      aria-hidden="true"
    >
      {companyInitials(name()) || name().charAt(0).toUpperCase()}
    </div>
  );
}
