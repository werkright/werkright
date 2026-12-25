import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { CodeBlock } from "@/components/elements/code/code-block";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import {
  AGENT_ASSISTANTS,
  AGENT_DOWNLOADS,
  AGENT_LOGIN,
  type AgentSystem,
} from "@/lib/config/constants";
import { AGENT_RELEASE, downloadsFor } from "@/lib/utils/system";
import { SetupStep } from "./setup-step";
import { WayTabs } from "./way-tabs";

const mcpConfig = (command: string) => `{
  "mcpServers": {
    "werkright": { "command": "${command}", "args": ["mcp"] }
  }
}`;

/** What the agent is and its setup, opened on the visitor's own system. */
export function AgentSetup(props: { system: AgentSystem | null }) {
  const t = useT();
  return (
    <Card variant="flat" class="gap-0 p-6">
      <h2 class="max-w-160 text-2xl/8 font-bold text-balance">
        {t("GET_AGENT.HEADLINE")}
      </h2>
      <p class="mt-3 max-w-180 text-sm/5.5">
        {t("GET_AGENT.INTRO", { app: env.VITE_APP_NAME })}
      </p>
      <Tabs defaultValue={props.system ?? "windows"} class="mt-6 gap-6">
        <TabsList>
          <For each={downloadsFor(props.system)}>
            {(download) => (
              <TabsTrigger value={download.system} class="px-3">
                {download.name}
              </TabsTrigger>
            )}
          </For>
        </TabsList>
        <For each={AGENT_DOWNLOADS}>
          {(download) => (
            <TabsContent value={download.system}>
              <ol class="flex flex-col gap-6">
                <SetupStep
                  n={1}
                  title={t("GET_AGENT.INSTALL_TITLE")}
                  text={t("GET_AGENT.INSTALL_TEXT")}
                >
                  <WayTabs
                    ways={download.ways.map((way) => ({
                      name: way.name,
                      code: way.run(AGENT_RELEASE),
                    }))}
                  />
                  <p class="flex flex-wrap gap-x-3 text-[13px]/5 text-muted-foreground">
                    {t("GET_AGENT.DOWNLOAD")}
                    <For each={download.files}>
                      {(file) => (
                        <a
                          href={`${AGENT_RELEASE}/download/${file.file}`}
                          class="underline underline-offset-2"
                        >
                          {file.name}
                        </a>
                      )}
                    </For>
                    <a
                      href={AGENT_RELEASE}
                      target="_blank"
                      rel="noopener"
                      class="underline underline-offset-2"
                    >
                      {t("GET_AGENT.RELEASE")}
                    </a>
                  </p>
                </SetupStep>
                <SetupStep
                  n={2}
                  title={t("GET_AGENT.LOGIN_TITLE")}
                  text={t("GET_AGENT.LOGIN_TEXT", { app: env.VITE_APP_NAME })}
                >
                  <CodeBlock code={AGENT_LOGIN} />
                </SetupStep>
                <SetupStep
                  n={3}
                  title={t("GET_AGENT.ADD_TITLE")}
                  text={t("GET_AGENT.ADD_TEXT")}
                >
                  <WayTabs
                    ways={[
                      ...AGENT_ASSISTANTS,
                      {
                        name: t("GET_AGENT.ADD_OTHER"),
                        code: mcpConfig(download.command),
                        note: t("GET_AGENT.ADD_OTHER_TEXT"),
                      },
                    ]}
                  />
                </SetupStep>
                <SetupStep
                  n={4}
                  title={t("GET_AGENT.USE_TITLE")}
                  text={t("GET_AGENT.USE_TEXT", { app: env.VITE_APP_NAME })}
                >
                  <CodeBlock
                    code={t("GET_AGENT.USE_EXAMPLE", {
                      app: env.VITE_APP_NAME,
                    })}
                  />
                </SetupStep>
              </ol>
            </TabsContent>
          )}
        </For>
      </Tabs>
      <p class="mt-6 max-w-180 text-[13px]/5 text-muted-foreground">
        {t("GET_AGENT.NEEDS", { app: env.VITE_APP_NAME })}
      </p>
    </Card>
  );
}
