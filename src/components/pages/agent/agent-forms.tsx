import { For } from "solid-js";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n";
import { AGENT_FORMS } from "@/lib/config/constants";
import { AgentSection } from "./agent-section";

/** The application systems the agent fills in, everything else stays a link. */
export function AgentForms() {
  const t = useT();
  return (
    <AgentSection title={t("GET_AGENT.FORMS_TITLE")}>
      <p class="max-w-180 text-sm/5">{t("GET_AGENT.FORMS_TEXT")}</p>
      <ul class="flex flex-wrap gap-2">
        <For each={AGENT_FORMS}>
          {(name) => (
            <li class="flex">
              <Badge variant="secondary" size="lg">
                {name}
              </Badge>
            </li>
          )}
        </For>
      </ul>
      <p class="max-w-180 text-sm/5">{t("GET_AGENT.FORMS_MORE")}</p>
    </AgentSection>
  );
}
