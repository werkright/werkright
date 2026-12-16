import { useNavigate } from "@solidjs/router";
import { Show, onSettled } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { ago, isNew } from "@/lib/utils/format";
import type { JobDetail } from "@/openapi/model";
import {
  AppliedButton,
  SaveButton,
} from "@/components/elements/job/job-actions";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Jobright's sticky bar above the detail: close with ESC, badges, save, applied and apply. */
export function JobActionBar(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const navigate = useNavigate();
  const close = (event: KeyboardEvent) => {
    if (event.key === "Escape") navigate(href("/jobs"));
  };
  onSettled(() => {
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  });
  return (
    <div class="flex flex-wrap items-center gap-2">
      <Tooltip>
        <TooltipTrigger
          aria-label={t("DETAIL.CLOSE")}
          render={(trigger) => (
            <a
              {...trigger}
              href={href("/jobs")}
              class={cn(buttonVariants({ variant: "outline", size: "sm" }))}
            />
          )}
        >
          <span class="icon-[lucide--x] size-4" aria-hidden="true" />
          <kbd class="rounded border px-1 text-[10px] text-muted-foreground">
            ESC
          </kbd>
        </TooltipTrigger>
        <TooltipContent>{t("DETAIL.CLOSE")}</TooltipContent>
      </Tooltip>
      <Badge variant="brand" size="lg">
        {ago(props.job.posted_at ?? props.job.first_seen, locale())}
      </Badge>
      <Show when={isNew(props.job.posted_at ?? props.job.first_seen)}>
        <Badge variant="info" size="lg">
          {t("JOB.NEW")}
        </Badge>
      </Show>
      <div class="ml-auto flex items-center gap-2">
        <SaveButton job={props.job} />
        <AppliedButton job={props.job} />
        <a
          href={props.job.url}
          target="_blank"
          rel="noopener"
          class={cn(buttonVariants({ variant: "brand", size: "cta" }))}
        >
          {t("JOB.APPLY")}
          <span
            class="icon-[lucide--arrow-up-right] size-4"
            aria-hidden="true"
          />
        </a>
      </div>
    </div>
  );
}
