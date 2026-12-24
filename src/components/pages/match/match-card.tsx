import { For, Show } from "solid-js";
import JobCard from "@/components/elements/job/job-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import { FIT_LABELS } from "@/lib/config/constants";
import type { Rated } from "@/lib/match/rate";
import type { Skill } from "@/lib/match/words";

const SHOWN = 8;

/** A job with how well it fits and why. A skill the CV does not name is one press away from the profile. */
export function MatchCard(props: {
  rated: Rated;
  skills: Skill[];
  onHave: (skill: number) => void;
}) {
  const t = useT();
  const locale = useLocale();
  const name = (skill: number) => props.skills[skill]?.[locale()] ?? "";
  const asked = () => props.rated.met.length + props.rated.open.length;
  return (
    <div class="flex flex-col gap-2">
      <JobCard job={props.rated.job} />
      <div class="flex flex-col gap-2 px-4 pb-3 text-[13px]/5">
        <p class="flex flex-wrap items-center gap-2">
          <Badge variant={FIT_LABELS[props.rated.fit].variant} size="tag">
            {t(FIT_LABELS[props.rated.fit].key)}
          </Badge>
          <Show
            when={props.rated.fit !== "unknown"}
            fallback={<span>{t("MATCH.UNKNOWN_TEXT")}</span>}
          >
            <span>
              {t("MATCH.FOUND", {
                met: String(props.rated.met.length),
                asked: String(asked()),
              })}
            </span>
          </Show>
          <Show when={props.rated.level}>
            <span class="text-muted-foreground">{t("MATCH.LEVEL_APART")}</span>
          </Show>
        </p>
        <Show when={props.rated.met.length}>
          <p>
            <span class="font-semibold">{t("MATCH.MET")}</span>{" "}
            {props.rated.met.slice(0, SHOWN).map(name).join(", ")}
          </p>
        </Show>
        <Show when={props.rated.open.length}>
          <div class="flex flex-wrap items-center gap-1.5">
            <span class="font-semibold">{t("MATCH.OPEN")}</span>
            <For each={props.rated.open.slice(0, SHOWN)}>
              {(skill) => (
                <Button
                  variant="chip"
                  size="chip"
                  title={t("MATCH.HAVE")}
                  aria-label={t("MATCH.HAVE_NAMED", { name: name(skill) })}
                  onClick={() => props.onHave(skill)}
                >
                  {name(skill)}
                  <span
                    class="icon-[lucide--plus] size-3.5"
                    aria-hidden="true"
                  />
                </Button>
              )}
            </For>
          </div>
        </Show>
      </div>
    </div>
  );
}
