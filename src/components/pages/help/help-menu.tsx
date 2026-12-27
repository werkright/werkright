import { For } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { HELP_SECTIONS } from "@/lib/config/help";

/** Every help page by section, the open one marked. */
export function HelpMenu(props: { current?: string }) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  return (
    <nav aria-label={t("HELP.MENU")} class="flex flex-col gap-5">
      <For each={HELP_SECTIONS}>
        {(section) => (
          <div>
            <h2 class="px-2 text-xs/5 font-semibold text-muted-foreground">
              {t(section.title)}
            </h2>
            <ul class="mt-1 flex flex-col">
              <For each={section.pages}>
                {(page) => (
                  <li>
                    <a
                      href={href("/docs/:id", { id: page.slug[locale()] })}
                      aria-current={
                        page.id === props.current ? "page" : undefined
                      }
                      class="block rounded-md px-2 py-1.5 text-[13px]/4.5 hover:bg-foreground/5 aria-[current=page]:bg-brand/20 aria-[current=page]:font-semibold"
                    >
                      {t(page.title)}
                    </a>
                  </li>
                )}
              </For>
            </ul>
          </div>
        )}
      </For>
    </nav>
  );
}
