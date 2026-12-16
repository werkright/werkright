import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { sourceName } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi/model";

/** Where the posting comes from and when it was seen, the detail's second tab. */
export function SourceDetails(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale(), { dateStyle: "medium" });
  return (
    <dl class="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-xl bg-surface p-4 text-sm">
      <dt class="text-muted-foreground">{t("DETAIL.SOURCE")}</dt>
      <dd>{sourceName(props.job.source)}</dd>
      <Show when={props.job.posted_at}>
        {(posted) => (
          <>
            <dt class="text-muted-foreground">{t("DETAIL.POSTED")}</dt>
            <dd>{day(posted())}</dd>
          </>
        )}
      </Show>
      <dt class="text-muted-foreground">{t("DETAIL.FIRST_SEEN")}</dt>
      <dd>{day(props.job.first_seen)}</dd>
      <dt class="text-muted-foreground">{t("DETAIL.LINK")}</dt>
      <dd class="min-w-0">
        <a
          href={props.job.url}
          target="_blank"
          rel="noopener"
          class="block truncate underline underline-offset-2"
        >
          {props.job.url}
        </a>
      </dd>
    </dl>
  );
}
