import { Errored, Show, createMemo } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getSalaries } from "@/lib/api/queries";
import { money, sourceName } from "@/lib/utils/format";
import { ContractKind, JobKind, type JobDetail } from "@/openapi";
import { SALARY_KIND_KEYS, marketsFirst } from "@/lib/config/constants";
import { useCollections } from "@/components/provider/state/collections-provider";
import { ToolCard } from "./tool-card";

/** First two longer words of the title, the salary search for similar jobs. */
const titleWords = (title: string) =>
  title
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word.length > 2)
    .slice(0, 2)
    .join(" ");

/** Jobright's "AI Tools" column, ours links to the posting, the tracker and the pay of similar jobs. */
export function JobTools(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const words = () => titleWords(props.job.title);
  const country = () => marketsFirst(props.job.countries)[0] ?? "";
  const currency = () => props.job.pay?.currency ?? "";
  const kind = () =>
    props.job.contract === ContractKind.freelance
      ? JobKind.freelance
      : JobKind.job;
  const keys = () => SALARY_KIND_KEYS[kind()];
  const salaries = createMemo(() =>
    getSalaries(kind(), words(), country(), currency()),
  );
  return (
    <>
      <h2 class="flex h-8 items-center text-sm font-semibold">
        {t("DETAIL.TOOLS")}
      </h2>
      <div class="flex flex-col gap-3">
        <ToolCard
          active
          external
          href={props.job.url}
          icon="icon-[lucide--external-link]"
          title={t("JOB.ORIGINAL")}
          text={t("DETAIL.TOOL_ORIGINAL", {
            source: sourceName(props.job.source),
          })}
        />
        <ToolCard
          href={href("/applications")}
          icon="icon-[lucide--list-checks]"
          title={t("DETAIL.TOOL_TRACK")}
          text={
            collections.isApplied(props.job.id)
              ? t("DETAIL.TOOL_TRACKED")
              : t("DETAIL.TOOL_TRACK_TEXT")
          }
        />
        {/* A side widget must not take the page down when its read fails. */}
        <Errored fallback={null}>
          <Show when={salaries().range}>
            {(range) => (
              <ToolCard
                href={href("/salaries", undefined, {
                  kind: kind() === JobKind.job ? undefined : kind(),
                  q: words(),
                  country: country() || undefined,
                  currency: salaries().currency,
                })}
                icon="icon-[lucide--circle-dollar-sign]"
                title={t(keys().similar)}
                text={t(keys().similarText, {
                  median: money(range().median, salaries().currency, locale()),
                  n: salaries().count,
                })}
              />
            )}
          </Show>
        </Errored>
      </div>
    </>
  );
}
