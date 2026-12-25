import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useT } from "@/i18n";
import { type AgentSystem } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { AGENT_RELEASE, downloadsFor, releaseFile } from "@/lib/utils/system";

/** What the agent is and its newest release for each system, the visitor's own first. */
export function AgentDownload(props: { system: AgentSystem | null }) {
  const t = useT();
  return (
    <Card variant="flat" class="gap-0 p-6">
      <h2 class="max-w-160 text-2xl/8 font-bold text-balance">
        {t("GET_AGENT.HEADLINE")}
      </h2>
      <p class="mt-3 max-w-180 text-sm/5.5">
        {t("GET_AGENT.INTRO", { app: env.VITE_APP_NAME })}
      </p>
      <div class="mt-6 flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <a
          href="#setup"
          class={cn(buttonVariants({ size: "lg" }), "gap-2 px-4")}
        >
          <span class="icon-[lucide--terminal] size-4" aria-hidden="true" />
          {t("GET_AGENT.TO_SETUP")}
        </a>
        <For each={downloadsFor(props.system)}>
          {(download) => (
            <a
              href={releaseFile(download.file)}
              class={cn(
                buttonVariants({ variant: "outline", size: "lg" }),
                "gap-2 px-4 max-sm:h-auto max-sm:min-h-10 max-sm:flex-wrap max-sm:gap-y-0 max-sm:py-2 max-sm:whitespace-normal",
              )}
            >
              <span class="icon-[lucide--download] size-4" aria-hidden="true" />
              {t("GET_AGENT.DOWNLOAD", { system: download.name })}
              <span class="text-xs font-normal opacity-60">
                {t(download.chip)}
              </span>
            </a>
          )}
        </For>
      </div>
      <p class="mt-4 text-[13px]/5 text-muted-foreground">
        {t("GET_AGENT.NEWEST")}{" "}
        <a
          href={AGENT_RELEASE}
          target="_blank"
          rel="noopener"
          class="underline underline-offset-2"
        >
          {t("GET_AGENT.RELEASE")}
        </a>
      </p>
      <p class="mt-1 max-w-180 text-[13px]/5 text-muted-foreground">
        {t("GET_AGENT.NEEDS", { app: env.VITE_APP_NAME })}
      </p>
    </Card>
  );
}
