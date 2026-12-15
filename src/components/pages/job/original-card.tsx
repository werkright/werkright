import { Show } from "solid-js";
import { useLocale, useT } from "../../../i18n";
import { sourceName } from "../../../lib/utils/format";
import type { JobDetail } from "../../../openapi/model";
import { buttonVariants } from "../../ui/button";

const card = "rounded-2xl bg-card ring-1 ring-foreground/10";

export function OriginalCard(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const day = (iso: string) =>
    new Date(iso).toLocaleDateString(locale(), { dateStyle: "medium" });
  return (
    <section class={[card, "flex flex-col gap-3 p-4 text-sm"]}>
      <h2 class="font-semibold">{t("DETAIL.ORIGINAL_TITLE")}</h2>
      <dl class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[13px]">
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
      </dl>
      <a
        href={props.job.url}
        target="_blank"
        rel="noopener"
        class={[buttonVariants("outline", "sm"), "w-full"]}
      >
        {t("JOB.ORIGINAL")}
        <span class="icon-[lucide--external-link] size-4" aria-hidden="true" />
      </a>
    </section>
  );
}

/** Median stated pay of open jobs whose title shares the first two words. */
