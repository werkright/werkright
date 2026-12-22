import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useT } from "@/i18n";
import { AGENT_NOTES } from "@/lib/config/constants";
import { AgentSection } from "./agent-section";

/** What to know before using the agent, its limits included. */
export function AgentNotes() {
  const t = useT();
  return (
    <AgentSection title={t("GET_AGENT.NOTES_TITLE")}>
      <dl class="grid gap-x-8 gap-y-5 md:grid-cols-2">
        <For each={AGENT_NOTES}>
          {(note) => (
            <div>
              <dt class="text-sm/5 font-semibold">{t(note.title)}</dt>
              <dd class="mt-1 text-sm/5">
                {t(note.text, { app: env.VITE_APP_NAME })}
              </dd>
            </div>
          )}
        </For>
      </dl>
    </AgentSection>
  );
}
