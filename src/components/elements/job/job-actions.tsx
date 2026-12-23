import { useCollections } from "@/components/provider/state/collections-provider";
import { Toggle, toggleVariants } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { cn } from "@/lib/utils/cn";
import { Show } from "solid-js";
import type { Job } from "@/openapi";

export function SaveButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const saved = () => collections.isSaved(props.job);
  const label = () => (saved() ? t("JOB.UNSAVE") : t("JOB.SAVE"));
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label()}
        render={(trigger) => (
          <Toggle
            {...trigger}
            variant="soft-destructive"
            size="icon-sm"
            pressed={saved()}
            onPressedChange={(_, details) => {
              // A double click must not also take off the job that moves under the pointer.
              if (
                details.event instanceof MouseEvent &&
                details.event.detail > 1
              )
                return;
              collections.toggleSaved(props.job);
            }}
          />
        )}
      >
        <span class="icon-[lucide--heart] size-4" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{label()}</TooltipContent>
    </Tooltip>
  );
}

/** A check like the heart, Jobright's pill once applied. Marking is one way, then it leads to the tracker, where an application gets removed. `compact` leaves phones the icon. */
export function AppliedButton(props: { job: Job; compact?: boolean }) {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  return (
    <Show
      when={collections.isApplied(props.job)}
      fallback={
        <Tooltip>
          <TooltipTrigger
            aria-label={t("JOB.MARK_APPLIED")}
            render={(trigger) => (
              <Toggle
                {...trigger}
                variant="soft"
                size="icon-sm"
                pressed={false}
                onPressedChange={() => collections.markApplied(props.job)}
              />
            )}
          >
            <span class="icon-[lucide--check] size-4" aria-hidden="true" />
          </TooltipTrigger>
          <TooltipContent>{t("JOB.MARK_APPLIED")}</TooltipContent>
        </Tooltip>
      }
    >
      <Tooltip>
        <TooltipTrigger
          aria-label={t("JOB.IN_TRACKER")}
          render={(trigger) => (
            <a
              {...trigger}
              href={href("/applications")}
              class={cn(
                toggleVariants({ variant: "pill", size: "cta" }),
                "bg-brand/25",
                props.compact && "max-sm:min-w-8 max-sm:px-2",
              )}
            />
          )}
        >
          <span class="icon-[lucide--check-check] size-4" aria-hidden="true" />
          <span class={props.compact ? "max-sm:hidden" : undefined}>
            {t("JOB.APPLIED")}
          </span>
        </TooltipTrigger>
        <TooltipContent>{t("JOB.IN_TRACKER")}</TooltipContent>
      </Tooltip>
    </Show>
  );
}
