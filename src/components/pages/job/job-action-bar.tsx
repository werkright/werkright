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

/** Jobright's bar above the detail, close with ESC, tag pills, save, applied and APPLY NOW. */
export function JobActionBar(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const navigate = useNavigate();
  const close = (event: KeyboardEvent) => {
    if (event.key === "Escape" && !event.defaultPrevented)
      navigate(href("/jobs"));
  };
  onSettled(() => {
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  });
  return (
    <div class="mb-4 flex flex-wrap items-center gap-1">
      <Tooltip>
        <TooltipTrigger
          aria-label={t("DETAIL.CLOSE")}
          render={(trigger) => (
            <a
              {...trigger}
              href={href("/jobs")}
              class={cn(
                buttonVariants({ variant: "chip", size: "chip" }),
                "mr-1 gap-2.5 px-2.5",
              )}
            />
          )}
        >
          <span class="icon-[lucide--x] size-5" aria-hidden="true" />
          <kbd class="rounded-sm bg-muted px-1 font-sans text-[9px] leading-4 text-muted-foreground">
            ESC
          </kbd>
        </TooltipTrigger>
        <TooltipContent variant="pill">{t("DETAIL.CLOSE")}</TooltipContent>
      </Tooltip>
      <Badge variant="info" size="lg">
        {ago(props.job.posted_at ?? props.job.first_seen, locale())}
      </Badge>
      <Show when={isNew(props.job.posted_at ?? props.job.first_seen)}>
        <Badge variant="secondary" size="lg">
          {t("JOB.NEW")}
        </Badge>
      </Show>
      <div class="ml-auto flex items-center gap-3">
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
