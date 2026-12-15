import { Show } from "solid-js";
import { useT } from "../../../i18n";
import type { JobDetail } from "../../../openapi/model";

export function JobDescription(props: { job: JobDetail }) {
  const t = useT();
  return (
    <>
      <hr class="my-6" />
      <h3 class="mb-3 flex items-center gap-2 text-xl font-bold">
        <span
          class="icon-[lucide--file-text] size-6 text-brand"
          aria-hidden="true"
        />
        {t("DETAIL.DESCRIPTION")}
      </h3>
      <Show
        when={props.job.description}
        fallback={
          <p class="text-muted-foreground">{t("DETAIL.NO_DESCRIPTION")}</p>
        }
      >
        {(text) => (
          <p class="text-[15px] leading-relaxed whitespace-pre-line">
            {text()}
          </p>
        )}
      </Show>
    </>
  );
}
