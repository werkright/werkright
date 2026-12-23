import { Errored, For, Loading, createMemo, createSignal } from "solid-js";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { buttonVariants } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { disconnectAgent, getAgents } from "@/lib/api/queries";
import { cn } from "@/lib/utils/cn";
import { formatDay } from "@/lib/utils/format";
import { SettingsRow } from "./settings-row";

/** The agents connected to the account, each can be disconnected. */
export function AgentSettings() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const agents = createMemo(() => getAgents());
  const [gone, setGone] = createSignal<number[]>([]);
  const [failed, setFailed] = createSignal<number | null>(null);
  const shown = () => agents().filter((a) => !gone().includes(a.id));
  const disconnect = async (id: number) => {
    setFailed(null);
    try {
      await disconnectAgent(id);
      setGone((ids) => [...ids, id]);
    } catch {
      setFailed(id);
    }
  };
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <SettingsRow title={t("AGENT.TITLE")} text={t("AGENT.TEXT")}>
          <a
            href={href("/get-agent")}
            class={cn(buttonVariants({ variant: "chip", size: "chip" }))}
          >
            <span class="icon-[lucide--download] size-4" aria-hidden="true" />
            {t("GET_AGENT.TITLE")}
          </a>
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
              error={
                failed() === agent.id ? t("AGENT.DISCONNECT_FAILED") : undefined
              }
            >
              <ConfirmAction
                variant="chip"
                size="chip"
                title={t("AGENT.DISCONNECT_TITLE", { name: agent.name })}
                text={t("AGENT.DISCONNECT_TEXT")}
                confirm={t("AGENT.DISCONNECT")}
                onConfirm={() => void disconnect(agent.id)}
              >
                <span class="icon-[lucide--unplug] size-4" aria-hidden="true" />
                {t("AGENT.DISCONNECT")}
              </ConfirmAction>
            </SettingsRow>
          )}
        </For>
      </Loading>
    </Errored>
  );
}
