import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { Job } from "@/openapi";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useCollections } from "@/components/provider/state/collections-provider";
import { jobParam, jobPath } from "@/lib/utils/slug";

/** Jobright's "..." menu at the top right of a card. */
export function JobCardMenu(props: { job: Job }) {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const copy = () =>
    void navigator.clipboard.writeText(
      new URL(
        href(jobPath(props.job), { id: jobParam(props.job) }),
        location.origin,
      ).href,
    );
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("JOB.ACTIONS")}
        render={(trigger) => (
          <Button
            {...trigger}
            variant="secondary"
            size="icon-xs"
            class="size-5.5 rounded-md"
          />
        )}
      >
        <span class="icon-[lucide--ellipsis] size-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-46">
        <DropdownMenuItem onClick={() => collections.toggleSaved(props.job)}>
          <span class="icon-[lucide--heart] size-4" aria-hidden="true" />
          {collections.isSaved(props.job.id) ? t("JOB.UNSAVE") : t("JOB.SAVE")}
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={collections.isApplied(props.job.id)}
          onClick={() => collections.markApplied(props.job)}
        >
          <span class="icon-[lucide--check-check] size-4" aria-hidden="true" />
          {t("JOB.MARK_APPLIED")}
        </DropdownMenuItem>
        <DropdownMenuItem onClick={copy}>
          <span class="icon-[lucide--link] size-4" aria-hidden="true" />
          {t("JOB.COPY_LINK")}
        </DropdownMenuItem>
        <DropdownMenuItem
          render={(item) => (
            <a {...item} href={props.job.url} target="_blank" rel="noopener" />
          )}
        >
          <span
            class="icon-[lucide--external-link] size-4"
            aria-hidden="true"
          />
          {t("DETAIL.ORIGINAL_POST")}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
