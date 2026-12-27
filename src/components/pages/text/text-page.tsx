import { createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { Card } from "@/components/ui/card";
import { useLocale, useT, type MessageKey } from "@/i18n";
import { formatDay } from "@/lib/utils/format";
import { PROSE, helpHtml, pageText } from "@/lib/utils/help";

/** A page that is one text, `src/content/pages/<id>.<locale>.md` under its lead. */
export function TextPage(props: {
  id: string;
  lead: MessageKey;
  updated: string;
}) {
  const t = useT();
  const locale = useLocale();
  const text = createMemo(() => pageText(props.id, locale()));
  return (
    <AppPage>
      <Card
        role="article"
        variant="flat"
        class="mx-auto block w-full max-w-208.25 p-6 lg:p-8"
      >
        <p class="text-xl/7.5 font-semibold text-balance">
          {t(props.lead, { app: env.VITE_APP_NAME })}
        </p>
        <div
          class={["mt-3 overflow-x-auto", PROSE]}
          // oxlint-disable-next-line solid/no-innerhtml -- our own Markdown, raw html in it is escaped
          innerHTML={helpHtml(text(), locale())}
        />
        <p class="mt-8 border-t pt-4 text-xs text-muted-foreground">
          {t("PAGES.UPDATED", { date: formatDay(props.updated, locale()) })}
        </p>
      </Card>
    </AppPage>
  );
}
