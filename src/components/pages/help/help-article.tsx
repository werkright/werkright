import { Link, Meta, Title } from "@solidjs/meta";
import { For, Show, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { Card } from "@/components/ui/card";
import { AppPage } from "@/components/layout/app/app-page";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { HELP_PAGES, type HelpPage } from "@/lib/config/help";
import { formatDay } from "@/lib/utils/format";
import { helpHtml, helpOutline, helpText } from "@/lib/utils/help";
import { HelpMenu } from "./help-menu";
import { HelpSearch } from "./help-search";

const PROSE =
  "mt-6 space-y-3 text-[15px]/6.5 wrap-anywhere [&_a]:underline [&_a]:underline-offset-2 [&_code]:rounded [&_code]:bg-foreground/6 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[13px] [&_h2]:scroll-mt-20 [&_h2]:pt-5 [&_h2]:text-xl/7 [&_h2]:font-bold [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-foreground/6 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5";

/** One help page: the menu on the left, the text, its outline on the right and the pages before and after it. */
export function HelpArticle(props: { page: HelpPage }) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const text = createMemo(() => helpText(props.page.id, locale()));
  const outline = () => helpOutline(text());
  const at = () => HELP_PAGES.indexOf(props.page);
  const link = (page: HelpPage) =>
    href("/docs/:id", { id: page.slug[locale()] });
  const title = () => `${t(props.page.title)} · ${env.VITE_APP_NAME}`;
  const lead = () => t(props.page.lead, { app: env.VITE_APP_NAME });
  return (
    <AppPage>
      <Title>{title()}</Title>
      <Meta property="og:title" content={title()} />
      <Meta name="description" content={lead()} />
      <Meta property="og:description" content={lead()} />
      <Link rel="canonical" href={`${env.VITE_SITE_URL}${link(props.page)}`} />
      <div class="mx-auto grid w-full max-w-280 gap-6 lg:grid-cols-[14rem_minmax(0,1fr)] xl:grid-cols-[14rem_minmax(0,1fr)_12rem]">
        <div class="flex flex-col gap-4 lg:sticky lg:top-20 lg:self-start">
          <HelpSearch />
          <div class="hidden lg:block">
            <HelpMenu current={props.page.id} />
          </div>
          <Collapsible class="lg:hidden">
            <CollapsibleTrigger class="group flex w-full items-center justify-between rounded-xl bg-card px-4 py-3 text-sm font-semibold ring-1 ring-border ring-inset">
              {t("HELP.MENU")}
              <span
                class="icon-[lucide--chevron-down] size-4 group-data-panel-open:rotate-180"
                aria-hidden="true"
              />
            </CollapsibleTrigger>
            <CollapsibleContent class="pt-3">
              <HelpMenu current={props.page.id} />
            </CollapsibleContent>
          </Collapsible>
        </div>
        <div class="min-w-0">
          <Card role="article" variant="flat" class="block p-6 lg:p-8">
            <h1 class="text-2xl/8 font-extrabold lg:text-3xl/9">
              {t(props.page.title)}
            </h1>
            <p class="mt-2 text-base/6 text-muted-foreground">{lead()}</p>
            <div
              class={PROSE}
              // oxlint-disable-next-line solid/no-innerhtml -- our own Markdown, raw html in it is escaped
              innerHTML={helpHtml(text(), locale())}
            />
            <p class="mt-8 border-t pt-4 text-xs text-muted-foreground">
              {t("HELP.UPDATED", {
                date: formatDay(props.page.updated, locale()),
              })}{" "}
              <a href={href("/contact")} class="underline underline-offset-2">
                {t("HELP.ASK")}
              </a>
            </p>
          </Card>
          <nav
            class="mt-4 grid gap-3 sm:grid-cols-2"
            aria-label={t("HELP.MORE")}
          >
            <For each={[at() - 1, at() + 1]}>
              {(i, position) => (
                <Show when={HELP_PAGES[i]} fallback={<span />}>
                  {(page) => (
                    <a
                      href={link(page())}
                      class={[
                        "rounded-xl bg-card px-4 py-3 ring-1 ring-border ring-inset hover:bg-foreground/4",
                        position() === 1 && "text-right",
                      ]}
                    >
                      <span class="block text-xs text-muted-foreground">
                        {t(position() === 0 ? "HELP.BEFORE" : "HELP.NEXT")}
                      </span>
                      <span class="block text-sm font-semibold">
                        {t(page().title)}
                      </span>
                    </a>
                  )}
                </Show>
              )}
            </For>
          </nav>
        </div>
        <nav
          class="hidden xl:sticky xl:top-20 xl:block xl:self-start"
          aria-label={t("HELP.ON_PAGE")}
        >
          <p class="text-xs/5 font-semibold text-muted-foreground">
            {t("HELP.ON_PAGE")}
          </p>
          <ul class="mt-1 flex flex-col gap-1.5 border-l pl-3">
            <For each={outline()}>
              {(entry) => (
                <li>
                  <a
                    href={`#${entry.id}`}
                    rel="external"
                    class="text-[13px]/4.5 text-muted-foreground hover:text-foreground"
                  >
                    {entry.heading}
                  </a>
                </li>
              )}
            </For>
          </ul>
        </nav>
      </div>
    </AppPage>
  );
}
