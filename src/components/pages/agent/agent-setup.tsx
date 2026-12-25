import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { CodeBlock } from "@/components/elements/code/code-block";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import {
  AGENT_ASSISTANTS,
  AGENT_DOWNLOADS,
  AGENT_LOGIN,
  type AgentSystem,
} from "@/lib/config/constants";
import { downloadsFor, releaseFile } from "@/lib/utils/system";
import { AgentSection } from "./agent-section";
import { SetupStep } from "./setup-step";

const mcpConfig = (command: string) => `{
  "mcpServers": {
    "werkright": { "command": "${command}", "args": ["mcp"] }
  }
}`;

/** The setup per system, opened on the visitor's own. */
export function AgentSetup(props: { system: AgentSystem | null }) {
  const t = useT();
  return (
    <AgentSection id="setup" title={t("GET_AGENT.SETUP_TITLE")}>
      <Tabs defaultValue={props.system ?? "windows"} class="gap-6">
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
                  text={t(download.terminal)}
                >
                  <CodeBlock
                    code={download.install(releaseFile(download.file))}
                  />
                  <Show when={download.warning}>
                    {(warning) => (
                      <p class="max-w-180 text-[13px]/5 text-muted-foreground">
                        {t(warning())}
                      </p>
                    )}
                  </Show>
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
                  <For each={AGENT_ASSISTANTS}>
                    {(assistant) => (
                      <>
                        <h4 class="mt-1 text-[13px]/5 font-medium">
                          {assistant.name}
                        </h4>
                        <CodeBlock code={assistant.add} />
                      </>
                    )}
                  </For>
                  <h4 class="mt-1 text-[13px]/5 font-medium">
                    {t("GET_AGENT.ADD_OTHER")}
                  </h4>
                  <CodeBlock code={mcpConfig(download.command)} />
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
    </AgentSection>
  );
}
