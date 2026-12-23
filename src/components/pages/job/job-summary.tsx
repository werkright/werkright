import { useLocale } from "@/i18n";
import { ago } from "@/lib/utils/format";
import type { JobDetail, Translation } from "@/openapi";
import { CompanyTile } from "@/components/elements/job/company-tile";
import { JobFacts } from "@/components/elements/job/job-facts";
import { titles } from "@/lib/utils/translation";
import { Show } from "solid-js";

/** Company, title and the two column facts at the top of the detail card. */
export function JobSummary(props: {
  job: JobDetail;
  translation: Translation | null | undefined;
}) {
  const locale = useLocale();
  const title = () =>
    titles(
      {
        title: props.job.title,
        title_en: props.translation?.title ?? props.job.title_en,
      },
      locale(),
    );
  return (
    <div class="min-w-0 flex-1">
      <div class="flex items-center gap-3 text-sm">
        <CompanyTile job={props.job} size="sm" />
        <span>
          <Show when={props.job.company}>
            {(company) => (
              <>
                <span class="font-medium">{company()}</span>
                {" · "}
              </>
            )}
          </Show>
          {ago(props.job.posted_at ?? props.job.first_seen, locale())}
        </span>
      </div>
      <h1 class="mt-3 text-xl/6 font-bold wrap-anywhere">{title().shown}</h1>
      <Show when={title().original}>
        {(original) => (
          <p lang="de" class="mt-1 text-sm text-muted-foreground">
            {original()}
          </p>
        )}
      </Show>
      <div class="mt-10">
        <JobFacts job={props.job} detail={props.job} />
      </div>
    </div>
  );
}
