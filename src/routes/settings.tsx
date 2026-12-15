import { useLocation } from "@solidjs/router";
import { For, type ParentProps } from "solid-js";
import { buttonVariants } from "../components/ui/button";
import {
  LOCALES,
  useLocale,
  useT,
  type Locale,
  type MessageKey,
} from "../i18n";
import { switchLocaleHref } from "../i18n/routing";
import { useCollections } from "../lib/collections";
import { THEME_OPTIONS, useTheme } from "../lib/theme";

const LANGUAGES: Record<Locale, { flag: string; label: MessageKey }> = {
  en: { flag: "icon-[flag--us-4x3]", label: "LANGUAGE.EN" },
  de: { flag: "icon-[flag--de-4x3]", label: "LANGUAGE.DE" },
};

const option =
  "flex h-10 items-center gap-2 rounded-lg px-3 text-sm ring-1 ring-foreground/10 hover:bg-muted aria-[current=true]:bg-brand/15 aria-[current=true]:ring-brand/60";

/** Jobright keeps settings in a modal without theme or language. Ours is a page with both. */
export default function Settings() {
  const t = useT();
  const locale = useLocale();
  const location = useLocation();
  const theme = useTheme();
  const collections = useCollections();

  const exportData = () => {
    const blob = new Blob([JSON.stringify(collections.store, null, 2)], {
      type: "application/json",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "werkright-data.json";
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div class="mx-auto flex max-w-3xl flex-col gap-3">
      <Section
        title={t("SETTINGS.APPEARANCE")}
        text={t("SETTINGS.APPEARANCE_TEXT")}
      >
        <For each={THEME_OPTIONS}>
          {(item) => (
            <button
              type="button"
              class={option}
              aria-current={theme.theme() === item.theme ? "true" : undefined}
              onClick={(event) => theme.choose(item.theme, event)}
            >
              <span class={[item.icon, "size-4"]} aria-hidden="true" />
              {t(item.label)}
            </button>
          )}
        </For>
      </Section>
      <Section
        title={t("SETTINGS.LANGUAGE")}
        text={t("SETTINGS.LANGUAGE_TEXT")}
      >
        <For each={LOCALES}>
          {(target) => (
            <a
              href={switchLocaleHref(
                location.pathname,
                location.search,
                locale(),
                target,
              )}
              hreflang={target}
              class={option}
              aria-current={locale() === target ? "true" : undefined}
            >
              <span
                class={[LANGUAGES[target].flag, "h-3.5 w-5 rounded-sm"]}
                aria-hidden="true"
              />
              {t(LANGUAGES[target].label)}
            </a>
          )}
        </For>
      </Section>
      <Section
        title={t("SETTINGS.DATA")}
        text={t("SETTINGS.DATA_TEXT", {
          saved: Object.keys(collections.store.saved).length,
          applications: Object.keys(collections.store.applications).length,
        })}
      >
        <button
          type="button"
          class={buttonVariants("outline")}
          onClick={exportData}
        >
          <span class="icon-[lucide--download] size-4" aria-hidden="true" />
          {t("SETTINGS.EXPORT")}
        </button>
        <button
          type="button"
          class={[buttonVariants("ghost"), "text-destructive"]}
          onClick={() => {
            if (window.confirm(t("SETTINGS.CLEAR_CONFIRM")))
              collections.clear();
          }}
        >
          <span class="icon-[lucide--trash-2] size-4" aria-hidden="true" />
          {t("SETTINGS.CLEAR")}
        </button>
      </Section>
    </div>
  );
}

function Section(props: ParentProps<{ title: string; text: string }>) {
  return (
    <section class="flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:flex-row sm:items-center">
      <div class="flex-1">
        <h2 class="text-[13px] font-semibold">{props.title}</h2>
        <p class="text-sm text-muted-foreground">{props.text}</p>
      </div>
      <div class="flex flex-wrap gap-2">{props.children}</div>
    </section>
  );
}
