import type { RouteDefinition } from "@solidjs/router";
import {
  JobListPage,
  preloadJobs,
} from "@/components/pages/jobs/job-list-page";
import { JobKind } from "@/openapi";

export const route = {
  preload: ({ location }) =>
    preloadJobs(JobKind.freelance, "/freelance", location.search),
} satisfies RouteDefinition;

export default function Freelance() {
  return <JobListPage kind={JobKind.freelance} path="/freelance" />;
}
