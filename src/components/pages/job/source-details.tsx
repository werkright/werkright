import { Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { CopyButton } from "@/components/elements/code/copy-button";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { sourceName, formatDay } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi";

/** Where the posting comes from and when it was seen, the detail's second tab. */
export function SourceDetails(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  return (
    <dl class="grid grid-cols-[auto_1fr] gap-x-8 gap-y-3 rounded-xl bg-surface p-4 text-sm">
      <dt class="text-muted-foreground">{t("DETAIL.SOURCE")}</dt>
      <dd>{sourceName(props.job.source, t)}</dd>
      <Show when={props.job.posted_at}>
        {(posted) => (
          <>
            <dt class="text-muted-foreground">{t("DETAIL.POSTED")}</dt>
            <dd>{formatDay(posted(), locale())}</dd>
          </>
        )}
      </Show>
      <dt class="text-muted-foreground">{t("DETAIL.FIRST_SEEN")}</dt>
      <dd>{formatDay(props.job.first_seen, locale())}</dd>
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
      <dt class="text-muted-foreground">{t("DETAIL.NUMBER")}</dt>
      <dd class="flex flex-wrap items-center gap-x-1.5">
        {props.job.id}
        <CopyButton text={String(props.job.id)} />
        <a
          href={href("/get-agent")}
          class="text-[13px] text-muted-foreground underline-offset-2 hover:underline"
        >
          {t("DETAIL.NUMBER_FOR", { app: env.VITE_APP_NAME })}
        </a>
      </dd>
    </dl>
  );
}
