import { Meta, Title } from "@solidjs/meta";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { AgentForms } from "@/components/pages/agent/agent-forms";
import { AgentNotes } from "@/components/pages/agent/agent-notes";
import { AgentSetup } from "@/components/pages/agent/agent-setup";
import { AgentSteps } from "@/components/pages/agent/agent-steps";
import { useT } from "@/i18n";
import { visitorSystem } from "@/lib/utils/system";

/** What the werkright agent does, its downloads and the setup. */
export default function GetAgent() {
  const t = useT();
  const title = () => `${t("GET_AGENT.TITLE")} · ${env.VITE_APP_NAME}`;
  const description = () =>
    t("GET_AGENT.DESCRIPTION", { app: env.VITE_APP_NAME });
  return (
    <AppPage>
      <Title>{title()}</Title>
      <Meta property="og:title" content={title()} />
      <Meta name="description" content={description()} />
      <Meta property="og:description" content={description()} />
      <div class="mx-auto flex w-full max-w-240 flex-col gap-4">
        <AgentSetup system={visitorSystem()} />
        <AgentSteps />
        <AgentForms />
        <AgentNotes />
      </div>
    </AppPage>
  );
}
