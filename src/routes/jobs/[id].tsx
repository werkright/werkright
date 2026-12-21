import { Link, Title } from "@solidjs/meta";
import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { JobActionBar } from "@/components/pages/job/job-action-bar";
import { JobDetailCard } from "@/components/pages/job/job-detail-card";
import { JobTools } from "@/components/pages/job/job-tools";
import { getJob } from "@/lib/api/queries";
import { JobPostingData } from "@/components/pages/job/job-posting-data";
import { localeOf, useLocale } from "@/i18n";
import { jobParam } from "@/lib/utils/slug";
import { localizedHref } from "@/i18n/routing";

export const route = {
  preload: ({ params, location }) => {
    void getJob(params.id ?? "", localeOf(location.pathname));
  },
} satisfies RouteDefinition;

/** Jobright's detail inside the shell, action bar, the tabbed card, tools on the right. */
export default function JobPage(props: RouteProps<"/jobs/:id">) {
  const locale = useLocale();
  const job = createMemo(() => getJob(props.params.id, locale()));
  return (
    <AppPage aside={<JobTools job={job()} />}>
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      {/* Every ad of a group points search engines at its lead ad. */}
      <Link
        rel="canonical"
        href={`${env.VITE_SITE_URL}${localizedHref(locale(), "/jobs/:id", { id: jobParam({ id: job().lead_id, title: job().title }) })}`}
      />
      <JobPostingData job={job()} />
      <JobActionBar job={job()} />
      <JobDetailCard job={job()} />
    </AppPage>
  );
}
