import { useNavigate } from "@solidjs/router";
import { onSettled } from "solid-js";
import { localeOf, useLocale, useT } from "@/i18n";
import { switchLocaleHref, useHref } from "@/i18n/routing";
import { ContractKind, type JobDetail } from "@/openapi";
import { origin } from "@/hooks/jobs/use-back-to-list";
import {
  AppliedButton,
  SaveButton,
} from "@/components/elements/job/job-actions";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

/** Jobright's bar above the detail, close with ESC, save, applied and APPLY NOW. */
export function JobActionBar(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const navigate = useNavigate();
  const back = () => {
    const from = origin();
    return from
      ? switchLocaleHref(from.path, from.search, localeOf(from.path), locale())
      : href(
          props.job.contract === ContractKind.freelance
            ? "/freelance"
            : "/jobs",
        );
  };
  // Back in the history keeps the scroll place, after a language switch only the address fits.
  const close = () => {
    const from = origin();
    if (from && localeOf(from.path) === locale()) history.go(-from.steps);
    else navigate(back());
  };
  const onEscape = (event: KeyboardEvent) => {
    if (event.key !== "Escape" || event.defaultPrevented) return;
    // Escape in a field or an open popup belongs to it.
    const busy =
      "input,textarea,select,[contenteditable],[role=menu],[role=listbox],[role=dialog]";
    if (event.target instanceof Element && event.target.closest(busy)) return;
    if (
      document.querySelector(
        ":is([role=menu],[role=listbox],[role=dialog])[data-open]",
      )
    )
      return;
    close();
  };
  onSettled(() => {
    window.addEventListener("keydown", onEscape);
    return () => window.removeEventListener("keydown", onEscape);
  });
  return (
    <div class="mb-4 flex flex-wrap items-center gap-1 max-md:sticky max-md:top-16 max-md:z-10 max-md:-mx-4 max-md:-mt-4 max-md:bg-background max-md:px-4 max-md:py-2">
      <Tooltip>
        <TooltipTrigger
          aria-label={t("DETAIL.CLOSE")}
          onClick={(event: MouseEvent) => {
            if (
              event.button ||
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey
            )
              return;
            event.preventDefault();
            close();
          }}
          render={(trigger) => (
            <a
              {...trigger}
              href={back()}
              class={cn(
                buttonVariants({ variant: "chip", size: "chip" }),
                "mr-1 gap-2.5 px-2.5",
              )}
            />
          )}
        >
          <span class="icon-[lucide--x] size-5" aria-hidden="true" />
          <kbd class="rounded-sm bg-muted px-1 font-sans text-[9px]/4 text-muted-foreground max-md:hidden">
            ESC
          </kbd>
        </TooltipTrigger>
        <TooltipContent>{t("DETAIL.CLOSE")}</TooltipContent>
      </Tooltip>
      <div class="ml-auto flex flex-wrap items-center justify-end gap-x-3 gap-y-1">
        <SaveButton job={props.job} />
        <AppliedButton job={props.job} compact />
        <a
          href={props.job.url}
          target="_blank"
          rel="noopener"
          class={cn(
            buttonVariants({
              variant: props.job.closed_at ? "outline" : "brand",
              size: "cta",
            }),
            "font-bold uppercase",
          )}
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
