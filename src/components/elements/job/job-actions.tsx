import { useT } from "../../../i18n";
import type { Job } from "../../../openapi/model";
import { useCollections } from "../../provider/state/collections-provider";

const roundButton =
  "grid size-8 place-items-center rounded-full bg-muted text-foreground transition-colors hover:bg-accent [&>span]:size-4";

export function SaveButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const saved = () => collections.isSaved(props.job.id);
  return (
    <button
      type="button"
      class={[roundButton, { "bg-destructive/15! text-destructive": saved() }]}
      aria-pressed={saved() ? "true" : "false"}
      title={saved() ? t("JOB.UNSAVE") : t("JOB.SAVE")}
      aria-label={saved() ? t("JOB.UNSAVE") : t("JOB.SAVE")}
      onClick={() => collections.toggleSaved(props.job)}
    >
      <span class="icon-[lucide--heart]" aria-hidden="true" />
    </button>
  );
}

export function AppliedButton(props: { job: Job }) {
  const t = useT();
  const collections = useCollections();
  const applied = () => collections.isApplied(props.job.id);
  return (
    <button
      type="button"
      class={[roundButton, { "bg-brand/25!": applied() }]}
      aria-pressed={applied() ? "true" : "false"}
      title={applied() ? t("JOB.APPLIED") : t("JOB.MARK_APPLIED")}
      aria-label={applied() ? t("JOB.APPLIED") : t("JOB.MARK_APPLIED")}
      onClick={() => collections.markApplied(props.job)}
    >
      <span class="icon-[lucide--check-check]" aria-hidden="true" />
    </button>
  );
}
