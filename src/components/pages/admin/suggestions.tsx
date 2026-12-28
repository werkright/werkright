import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { SUGGESTION_LABELS } from "@/lib/config/constants";
import { ago } from "@/lib/utils/format";
import type { AdminSuggestion } from "@/openapi";

/** Ideas users sent through their agent, the newest first. */
export function Suggestions(props: { suggestions: AdminSuggestion[] }) {
  const t = useT();
  const locale = useLocale();
  return (
    <ul class="flex flex-col gap-3">
      <For
        each={props.suggestions}
        fallback={<li class="text-muted-foreground">{t("ADMIN.NOTHING")}</li>}
      >
        {(idea) => (
          <li>
            <div class="flex justify-between gap-3">
              <span class="font-medium">
                {t(SUGGESTION_LABELS[idea.about] ?? "ADMIN.ABOUT.OTHER")}
              </span>
              <span class="shrink-0 text-muted-foreground">
                {ago(idea.created_at, locale())}
              </span>
            </div>
            <p class="wrap-anywhere">{idea.text}</p>
          </li>
        )}
      </For>
    </ul>
  );
}
