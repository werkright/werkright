import { For, Show } from "solid-js";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useLocale, useT } from "@/i18n";
import { SUSPECT_LABELS, intlLocale } from "@/lib/config/constants";
import {
  SuspectKind,
  type Suspect,
  type Watch,
  type WatchHour,
} from "@/openapi";
import { AdminSection } from "./admin-section";

const all = (h: WatchHour) => h.people + h.engines + h.refused;

/** Job reads per hour and the networks and accounts that read like a program. */
export function WatchPanel(props: { watch: Watch }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const most = () => Math.max(1, ...props.watch.hours.map(all));
  const clock = (at: string) =>
    new Date(at).toLocaleTimeString(intlLocale(locale()), {
      hour: "2-digit",
      minute: "2-digit",
    });
  const text = (h: WatchHour) =>
    t("ADMIN.WATCH_HOUR", {
      people: number(h.people),
      engines: number(h.engines),
      refused: number(h.refused),
    });
  const who = (s: Suspect) =>
    t(SUSPECT_LABELS[s.kind], {
      who: s.kind === SuspectKind.peak ? clock(s.who) : s.who,
    });
  return (
    <>
      <AdminSection title={t("ADMIN.WATCH")}>
        <Show
          when={props.watch.suspects.length}
          fallback={
            <p class="flex items-center gap-2 text-muted-foreground">
              <span
                class="icon-[lucide--check] size-4 text-leaf"
                aria-hidden="true"
              />
              {t("ADMIN.NO_SUSPECTS")}
            </p>
          }
        >
          <ul class="divide-y text-sm">
            <For each={props.watch.suspects}>
              {(suspect) => (
                <li class="flex flex-wrap items-center gap-x-4 gap-y-1 py-2.5">
                  <span class="min-w-0 flex-1 font-medium wrap-anywhere">
                    {who(suspect)}
                  </span>
                  <span class="text-muted-foreground tabular-nums">
                    {suspect.limit
                      ? t("ADMIN.OF_LIMIT", {
                          n: number(suspect.count),
                          limit: number(suspect.limit),
                        })
                      : number(suspect.count)}
                  </span>
                  <Show when={suspect.refused}>
                    <Badge variant="destructive" size="tag">
                      {t("ADMIN.REFUSED_N", { n: number(suspect.refused) })}
                    </Badge>
                  </Show>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </AdminSection>
      <AdminSection title={t("ADMIN.READS")} note={t("ADMIN.WATCH_NOTE")}>
        <Show
          when={props.watch.hours.length}
          fallback={
            <p class="text-sm text-muted-foreground">{t("ADMIN.NO_READS")}</p>
          }
        >
          <div>
            <div class="flex h-40 items-end gap-0.5">
              <For each={props.watch.hours}>
                {(hour) => (
                  <Tooltip>
                    <TooltipTrigger
                      render={(trigger) => (
                        <button
                          {...trigger}
                          type="button"
                          aria-label={`${clock(hour.at)}, ${text(hour)}`}
                          class="flex h-full max-w-10 min-w-0 flex-1 cursor-default flex-col justify-end hover:opacity-70"
                        >
                          <span
                            class="rounded-t-sm bg-destructive"
                            style={{
                              height: `${(hour.refused / most()) * 100}%`,
                            }}
                          />
                          <span
                            class="bg-foreground/20"
                            style={{
                              height: `${(hour.engines / most()) * 100}%`,
                            }}
                          />
                          <span
                            class="bg-leaf"
                            style={{
                              height: `${(hour.people / most()) * 100}%`,
                            }}
                          />
                        </button>
                      )}
                    />
                    <TooltipContent>
                      {clock(hour.at)}
                      <br />
                      {text(hour)}
                    </TooltipContent>
                  </Tooltip>
                )}
              </For>
            </div>
            <p class="mt-2 flex flex-wrap gap-x-4 gap-y-1 border-t pt-2 text-[13px] text-muted-foreground">
              <For
                each={
                  [
                    { key: "ADMIN.PEOPLE", color: "bg-leaf" },
                    { key: "ADMIN.ENGINES", color: "bg-foreground/20" },
                    { key: "ADMIN.REFUSED", color: "bg-destructive" },
                  ] as const
                }
              >
                {(entry) => (
                  <span class="flex items-center gap-1.5">
                    <span
                      class={["size-2.5 rounded-xs", entry.color]}
                      aria-hidden="true"
                    />
                    {t(entry.key)}
                  </span>
                )}
              </For>
            </p>
          </div>
        </Show>
      </AdminSection>
    </>
  );
}
