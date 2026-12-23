import { createSignal } from "solid-js";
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
  const [copied, setCopied] = createSignal(false);
  const copy = () =>
    void navigator.clipboard
      .writeText(
        new URL(
          href(jobPath(props.job), { id: jobParam(props.job) }),
          location.origin,
        ).href,
      )
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      });
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={t("JOB.ACTIONS")}
        render={(trigger) => (
          <Button
            {...trigger}
            variant="secondary"
            size="icon-xs"
            class="relative size-5.5 rounded-md after:absolute after:-inset-2.5 after:content-['']"
          />
        )}
      >
        <span class="icon-[lucide--ellipsis] size-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-54">
        <DropdownMenuItem
          disabled={collections.isApplied(props.job)}
          onClick={() => collections.markApplied(props.job)}
        >
          <span class="icon-[lucide--check-check] size-4" aria-hidden="true" />
          {t("JOB.MARK_APPLIED")}
        </DropdownMenuItem>
        <DropdownMenuItem closeOnClick={false} onClick={copy}>
          <span
            class={[
              copied() ? "icon-[lucide--check]" : "icon-[lucide--link]",
              "size-4",
            ]}
            aria-hidden="true"
          />
          <span aria-live="polite">
            {copied() ? t("DETAIL.COPIED") : t("JOB.COPY_LINK")}
          </span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
