import { Link, Meta, Title } from "@solidjs/meta";
import type { RoutePreloadFuncArgs } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { JobActionBar } from "@/components/pages/job/job-action-bar";
import { JobDetailCard } from "@/components/pages/job/job-detail-card";
import { JobPostingData } from "@/components/pages/job/job-posting-data";
import { JobTools } from "@/components/pages/job/job-tools";
import { localeOf, useLocale, useT } from "@/i18n";
import { useTranslation } from "@/hooks/jobs/use-translation";
import { localizedHref } from "@/i18n/routing";
import { getJob } from "@/lib/api/queries";
import { MARKET_CODES } from "@/lib/config/constants";
import { formatDay } from "@/lib/utils/format";
import { jobParam, jobPath } from "@/lib/utils/slug";
import { ogUrl } from "@/og/links";
import { titles } from "@/lib/utils/translation";

type DetailPath = "/jobs/:id" | "/freelance/:id";

/** Preload of a detail route, the same arguments the page reads. */
export function preloadJob(path: DetailPath, args: RoutePreloadFuncArgs) {
  void getJob(args.params.id ?? "", localeOf(args.location.pathname), path);
}

/** Jobright's detail inside the shell, action bar, the tabbed card, tools on the right, for a job or a project. */
export function JobPage(props: { param: string; path: DetailPath }) {
  const t = useT();
  const locale = useLocale();
  const job = createMemo(() => getJob(props.param, locale(), props.path));
  const translation = useTranslation(job);
  const title = () =>
    titles(
      {
        title: job().title,
        title_en: translation()?.title ?? job().title_en,
      },
      locale(),
    ).shown;
  const summary = () =>
    [job().company, ...job().locations.slice(0, 3)].filter(Boolean).join(" · ");
  return (
    <AppPage aside={<JobTools job={job()} />}>
      <Title>{`${title()} · ${env.VITE_APP_NAME}`}</Title>
      <Meta property="og:title" content={title()} />
      <Meta
        property="og:image"
        content={ogUrl(
          "job",
          { id: job().id, locale: locale() },
          env.VITE_SITE_URL,
        )}
      />
      <Meta name="description" content={summary()} />
      <Meta property="og:description" content={summary()} />
      {/* Every ad of a group points search engines at its lead ad. */}
      <Link
        rel="canonical"
        href={`${env.VITE_SITE_URL}${localizedHref(locale(), jobPath(job()), { id: jobParam({ id: job().lead_id, title: job().title }) })}`}
      />
      {/* The list shows only our markets, a job elsewhere is reached by its address or a saved link alone. */}
      <Show
        when={job().countries.some((code) => MARKET_CODES.includes(code))}
        fallback={<Meta name="robots" content="noindex" />}
      >
        <JobPostingData job={job()} />
      </Show>
      <JobActionBar job={job()} />
      <Show when={job().closed_at}>
        {(closed) => (
          <p class="mb-4 flex items-center gap-2 rounded-xl bg-destructive/10 px-4 py-3 text-sm font-medium">
            <span
              class="icon-[lucide--circle-off] size-4 shrink-0 text-destructive"
              aria-hidden="true"
            />
            {t("DETAIL.CLOSED_SINCE", { date: formatDay(closed(), locale()) })}
          </p>
        )}
      </Show>
      <JobDetailCard job={job()} translation={translation()} />
    </AppPage>
  );
}
