import { Show } from "solid-js";
import { useT } from "@/i18n";
import type { JobDetail } from "@/openapi/model";

/** Jobright's section heading with its colored 32px icon, then the posting's own text. */
export function JobDescription(props: { job: JobDetail }) {
  const t = useT();
  return (
    <section>
      <h3 class="mb-3 flex items-center gap-2 text-xl leading-8 font-bold">
        <span class="grid size-8 place-items-center rounded-lg bg-brand/25">
          <span class="icon-[lucide--file-text] size-5" aria-hidden="true" />
        </span>
        {t("DETAIL.DESCRIPTION")}
      </h3>
      <Show
        when={props.job.description}
        fallback={
          <p class="text-sm text-muted-foreground">
            {t("DETAIL.NO_DESCRIPTION")}
          </p>
        }
      >
        {(text) => (
          <p class="text-sm leading-[21px] whitespace-pre-line">{text()}</p>
        )}
      </Show>
    </section>
  );
}
