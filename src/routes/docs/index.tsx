import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { HelpSearch } from "@/components/pages/help/help-search";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { HELP_SECTIONS } from "@/lib/config/help";

/** The help section's start, the search and every page by section. */
export default function HelpStart() {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  return (
    <AppPage>
      <div class="mx-auto w-full max-w-240">
        <div class="rounded-2xl bg-brand/25 px-6 py-10 text-center">
          <p class="mx-auto max-w-xl text-2xl/8 font-extrabold text-balance">
            {t("HELP.HEADLINE")}
          </p>
          <div class="mx-auto mt-5 max-w-md text-left">
            <HelpSearch />
          </div>
        </div>
        <div class="mt-4 gap-4 md:columns-2">
          <For each={HELP_SECTIONS}>
            {(section) => (
              <Card variant="flat" class="mb-4 block break-inside-avoid p-6">
                <h2 class="flex items-center gap-2 text-lg/7 font-bold">
                  <span class="grid size-8 place-items-center rounded-lg bg-brand/25">
                    <span class={[section.icon, "size-5"]} aria-hidden="true" />
                  </span>
                  {t(section.title)}
                </h2>
                <ul class="mt-3 flex flex-col gap-3">
                  <For each={section.pages}>
                    {(page) => (
                      <li>
                        <a
                          href={href("/docs/:id", {
                            id: page.slug[locale()],
                          })}
                          class="group block"
                        >
                          <span class="block text-sm font-semibold group-hover:underline">
                            {t(page.title)}
                          </span>
                          <span class="block text-[13px]/4.5 text-muted-foreground">
                            {t(page.lead, { app: env.VITE_APP_NAME })}
                          </span>
                        </a>
                      </li>
                    )}
                  </For>
                </ul>
              </Card>
            )}
          </For>
        </div>
        <p class="mt-2 text-center text-sm text-muted-foreground">
          {t("HELP.NOT_FOUND")}{" "}
          <a href={href("/contact")} class="underline underline-offset-2">
            {t("HELP.ASK")}
          </a>
        </p>
      </div>
    </AppPage>
  );
}
