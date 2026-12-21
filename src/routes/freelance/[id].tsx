import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { JobPage, preloadJob } from "@/components/pages/job/job-page";

export const route = {
  preload: (args) => preloadJob("/freelance/:id", args),
} satisfies RouteDefinition;

export default function Project(props: RouteProps<"/freelance/:id">) {
  return <JobPage param={props.params.id} path="/freelance/:id" />;
}
