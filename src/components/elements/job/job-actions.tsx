import { useCollections } from "@/components/provider/state/collections-provider";
import { Toggle } from "@/components/ui/toggle";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useT } from "@/i18n";
import type { Job } from "@/openapi/model";

export function SaveButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const saved = () => collections.isSaved(props.job.id);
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
            onPressedChange={() => collections.toggleSaved(props.job)}
          />
        )}
      >
        <span class="icon-[lucide--heart] size-4" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{label()}</TooltipContent>
    </Tooltip>
  );
}

/** Marking is one way, the tracker is where an application gets removed. */
export function AppliedButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const applied = () => collections.isApplied(props.job.id);
  const label = () => (applied() ? t("JOB.APPLIED") : t("JOB.MARK_APPLIED"));
  return (
    <Tooltip>
      <TooltipTrigger
        aria-label={label()}
        render={(trigger) => (
          <Toggle
            {...trigger}
            variant="soft"
            size="icon-sm"
            pressed={applied()}
            onPressedChange={() => collections.markApplied(props.job)}
          />
        )}
      >
        <span class="icon-[lucide--check-check] size-4" aria-hidden="true" />
      </TooltipTrigger>
      <TooltipContent>{label()}</TooltipContent>
    </Tooltip>
  );
}
