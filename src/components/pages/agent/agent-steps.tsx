import { For } from "solid-js";
import { useT } from "@/i18n";
import { AGENT_STEPS } from "@/lib/config/constants";
import { AgentSection } from "./agent-section";

/** One application from the form to the tracker, with the approval in between. */
export function AgentSteps() {
  const t = useT();
  return (
    <AgentSection title={t("GET_AGENT.HOW_TITLE")}>
      <ol class="grid gap-x-8 gap-y-6 md:grid-cols-2">
        <For each={AGENT_STEPS}>
          {(step) => (
            <li class="flex gap-3">
              <span class="grid size-9 shrink-0 place-items-center rounded-lg bg-brand/25">
                <span class={[step.icon, "size-4.5"]} aria-hidden="true" />
              </span>
              <div class="min-w-0">
                <h3 class="text-sm/5 font-semibold">{t(step.title)}</h3>
                <p class="mt-1 text-sm/5">{t(step.text)}</p>
              </div>
            </li>
          )}
        </For>
      </ol>
    </AgentSection>
  );
}
