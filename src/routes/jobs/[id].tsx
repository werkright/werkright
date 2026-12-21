import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { JobPage, preloadJob } from "@/components/pages/job/job-page";

export const route = {
  preload: (args) => preloadJob("/jobs/:id", args),
} satisfies RouteDefinition;

export default function Job(props: RouteProps<"/jobs/:id">) {
  return <JobPage param={props.params.id} path="/jobs/:id" />;
}
