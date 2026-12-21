import {
  Errored,
  For,
  Loading,
  Show,
  createMemo,
  createSignal,
} from "solid-js";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import { disconnectAgent, getAgents } from "@/lib/api/queries";
import { formatDay } from "@/lib/utils/format";
import { SettingsRow } from "./settings-row";

/** The agents connected to the account, each can be disconnected. */
export function AgentSettings() {
  const t = useT();
  const locale = useLocale();
  const agents = createMemo(() => getAgents());
  const [gone, setGone] = createSignal<number[]>([]);
  const shown = () => agents().filter((a) => !gone().includes(a.id));
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <SettingsRow title={t("AGENT.TITLE")} text={t("AGENT.TEXT")}>
          <Show when={!shown().length}>
            <span class="text-[13px] text-muted-foreground">
              {t("AGENT.EMPTY")}
            </span>
          </Show>
        </SettingsRow>
        <For each={shown()}>
          {(agent) => (
            <SettingsRow
              title={agent.name}
              text={[
                t("AGENT.CONNECTED_ON", {
                  date: formatDay(agent.created_at, locale()),
                }),
                agent.last_used_at
                  ? t("AGENT.LAST_USED", {
                      date: formatDay(agent.last_used_at, locale()),
                    })
                  : "",
              ]
                .filter(Boolean)
                .join(", ")}
            >
              <Button
                variant="chip"
                size="chip"
                onClick={() => {
                  setGone((ids) => [...ids, agent.id]);
                  void disconnectAgent(agent.id);
                }}
              >
                <span class="icon-[lucide--unplug] size-4" aria-hidden="true" />
                {t("AGENT.DISCONNECT")}
              </Button>
            </SettingsRow>
          )}
        </For>
      </Loading>
    </Errored>
  );
}
