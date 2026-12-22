import { createSignal } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { JobDetail, Translation } from "@/openapi";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils/cn";
import { JobDescription } from "./job-description";
import { JobSummary } from "./job-summary";
import { JobSources } from "./job-sources";
import { JobTags } from "./job-tags";
import { SalaryPanel } from "./salary-panel";
import { SourceDetails } from "./source-details";
import { jobParam, jobPath } from "@/lib/utils/slug";

/** Jobright's white detail card, tabs with text actions, then the overview or the source. */
export function JobDetailCard(props: {
  job: JobDetail;
  translation: Translation | undefined;
}) {
  const t = useT();
  const href = useHref();
  const [copied, setCopied] = createSignal(false);
  const share = () =>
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
    <Card role="article" variant="flat" class="gap-0 px-6 pt-0 pb-6">
      <Tabs defaultValue="overview" class="gap-0">
        <div class="flex items-center gap-2 border-b">
          <TabsList variant="line" size="lg">
            <TabsTrigger value="overview">
              {t("DETAIL.TAB_OVERVIEW")}
            </TabsTrigger>
            <TabsTrigger value="source">{t("DETAIL.TAB_SOURCE")}</TabsTrigger>
          </TabsList>
          <div class="ml-auto flex items-center gap-1">
            <Button
              variant="ghost"
              size="xs"
              aria-label={t("DETAIL.SHARE")}
              onClick={share}
            >
              <span
                class={[
                  copied() ? "icon-[lucide--check]" : "icon-[lucide--share-2]",
                  "size-4",
                ]}
                aria-hidden="true"
              />
              <span class="hidden sm:inline" aria-live="polite">
                {copied() ? t("DETAIL.COPIED") : t("DETAIL.SHARE")}
              </span>
            </Button>
            <a
              href={props.job.url}
              target="_blank"
              rel="noopener"
              aria-label={t("DETAIL.ORIGINAL_POST")}
              class={cn(buttonVariants({ variant: "ghost", size: "xs" }))}
            >
              <span
                class="icon-[lucide--file-text] size-4"
                aria-hidden="true"
              />
              <span class="hidden sm:inline">{t("DETAIL.ORIGINAL_POST")}</span>
            </a>
          </div>
        </div>
        <TabsContent value="overview" class="flex flex-col gap-8 pt-6">
          <div class="flex flex-col gap-6 lg:flex-row">
            <JobSummary job={props.job} translation={props.translation} />
            <SalaryPanel job={props.job} />
          </div>
          <Separator />
          <JobTags job={props.job} />
          <JobSources job={props.job} />
          <Separator />
          <JobDescription job={props.job} translation={props.translation} />
        </TabsContent>
        <TabsContent value="source" class="pt-6">
          <SourceDetails job={props.job} />
        </TabsContent>
      </Tabs>
    </Card>
  );
}
