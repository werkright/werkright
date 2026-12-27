import { For, Show, createSignal } from "solid-js";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { HELP_PAGES, type HelpPage } from "@/lib/config/help";
import { helpText } from "@/lib/utils/help";

type Entry = { page: HelpPage; words: string };

/** Finds help pages by every word typed, in the browser. The texts load when the field is first used. */
export function HelpSearch() {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const [query, setQuery] = createSignal("");
  const [entries, setEntries] = createSignal<Entry[]>([]);
  const load = async () => {
    if (entries().length) return;
    const texts = await Promise.all(
      HELP_PAGES.map((page) => helpText(page.id, locale())),
    );
    setEntries(
      HELP_PAGES.map((page, i) => ({
        page,
        words: `${t(page.title)} ${t(page.lead)} ${texts[i]}`.toLowerCase(),
      })),
    );
  };
  const words = () => query().toLowerCase().split(/\s+/).filter(Boolean);
  const found = () =>
    entries()
      .filter((e) => words().every((word) => e.words.includes(word)))
      // A word in the title says more than one somewhere in the text.
      .toSorted((a, b) => inTitle(b) - inTitle(a));
  const inTitle = (e: Entry) =>
    words().filter((word) => t(e.page.title).toLowerCase().includes(word))
      .length;
  return (
    <div class="relative">
      <InputGroup variant="pill">
        <InputGroupAddon>
          <span class="icon-[lucide--search] size-4" aria-hidden="true" />
        </InputGroupAddon>
        <InputGroupInput
          type="search"
          maxlength={100}
          placeholder={t("HELP.SEARCH")}
          aria-label={t("HELP.SEARCH")}
          onFocus={() => void load()}
          onInput={(event: InputEvent & { currentTarget: HTMLInputElement }) =>
            setQuery(event.currentTarget.value)
          }
        />
      </InputGroup>
      <Show when={words().length > 0 && entries().length > 0}>
        <ul
          class="absolute inset-x-0 top-full z-10 mt-2 max-h-96 overflow-y-auto rounded-xl bg-popover p-1 shadow-md ring-1 ring-border"
          aria-live="polite"
        >
          <For
            each={found()}
            fallback={
              <li class="px-3 py-2 text-[13px] text-muted-foreground">
                {t("HELP.NOTHING")}
              </li>
            }
          >
            {(entry) => (
              <li>
                <a
                  href={href("/docs/:id", { id: entry.page.slug[locale()] })}
                  class="block rounded-lg px-3 py-2 hover:bg-foreground/5"
                >
                  <span class="block text-sm font-semibold">
                    {t(entry.page.title)}
                  </span>
                  <span class="block text-xs/4.5 text-muted-foreground">
                    {t(entry.page.lead)}
                  </span>
                </a>
              </li>
            )}
          </For>
        </ul>
      </Show>
    </div>
  );
}
