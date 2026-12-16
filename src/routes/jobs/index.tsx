import type { RouteDefinition } from "@solidjs/router";
import {
  JobListPage,
  preloadJobs,
} from "@/components/pages/jobs/job-list-page";
import { JobKind } from "@/openapi";

export const route = {
  preload: ({ location }) => preloadJobs(JobKind.job, "/jobs", location.search),
} satisfies RouteDefinition;

export default function Jobs() {
  return <JobListPage kind={JobKind.job} path="/jobs" />;
}
