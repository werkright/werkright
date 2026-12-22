import { Link, Meta, Title } from "@solidjs/meta";
import type { RoutePreloadFuncArgs } from "@solidjs/router";
import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { JobActionBar } from "@/components/pages/job/job-action-bar";
import { JobDetailCard } from "@/components/pages/job/job-detail-card";
import { JobPostingData } from "@/components/pages/job/job-posting-data";
import { JobTools } from "@/components/pages/job/job-tools";
import { localeOf, useLocale } from "@/i18n";
import { useTranslation } from "@/hooks/jobs/use-translation";
import { localizedHref } from "@/i18n/routing";
import { getJob } from "@/lib/api/queries";
import { jobParam, jobPath } from "@/lib/utils/slug";

type DetailPath = "/jobs/:id" | "/freelance/:id";

/** Preload of a detail route, the same arguments the page reads. */
export function preloadJob(path: DetailPath, args: RoutePreloadFuncArgs) {
  void getJob(args.params.id ?? "", localeOf(args.location.pathname), path);
}

/** Jobright's detail inside the shell, action bar, the tabbed card, tools on the right, for a job or a project. */
export function JobPage(props: { param: string; path: DetailPath }) {
  const locale = useLocale();
  const job = createMemo(() => getJob(props.param, locale(), props.path));
  const translation = useTranslation(job);
  const summary = () =>
    [job().company, ...job().locations.slice(0, 3)].filter(Boolean).join(" · ");
  return (
    <AppPage aside={<JobTools job={job()} />}>
      <Title>{`${job().title} · ${env.VITE_APP_NAME}`}</Title>
      <Meta property="og:title" content={job().title} />
      <Meta name="description" content={summary()} />
      <Meta property="og:description" content={summary()} />
      {/* Every ad of a group points search engines at its lead ad. */}
      <Link
        rel="canonical"
        href={`${env.VITE_SITE_URL}${localizedHref(locale(), jobPath(job()), { id: jobParam({ id: job().lead_id, title: job().title }) })}`}
      />
      <JobPostingData job={job()} />
      <JobActionBar job={job()} />
      <JobDetailCard job={job()} translation={translation()} />
    </AppPage>
  );
}
