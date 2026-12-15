import type { Job } from "../../../openapi/model";

/** Company initial on a tinted tile, where Jobright shows the logo. */
export function CompanyTile(props: { job: Job; size: "sm" | "lg" }) {
  const initial = () =>
    (props.job.company ?? props.job.title).trim().charAt(0).toUpperCase();
  return (
    <div
      class={[
        "grid shrink-0 place-items-center rounded-lg bg-muted font-semibold text-muted-foreground",
        props.size === "lg" ? "size-18 text-2xl" : "size-10 text-base",
      ]}
      aria-hidden="true"
    >
      {initial()}
    </div>
  );
}
