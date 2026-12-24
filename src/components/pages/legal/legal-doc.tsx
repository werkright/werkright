import { For, Show, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { Card } from "@/components/ui/card";
import { useT, type MessageKey } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getLegal } from "@/lib/api/queries";
import type { LegalSection } from "@/lib/types";

/** A legal text, the operator's identity filled in from the server's env. */
export function LegalDoc(props: {
  updated: MessageKey;
  intro: MessageKey;
  sections: LegalSection[];
}) {
  const t = useT();
  const href = useHref();
  const legal = createMemo(() => getLegal());
  const or = (value: string) => value || t("COMMON.PENDING");
  const values = () => ({
    app: env.VITE_APP_NAME,
    name: or(legal().name),
    address: or(legal().address),
    vatId: or(legal().vatId),
    email: legal().email,
  });
  return (
    <Card
      role="article"
      variant="flat"
      class="mx-auto block w-full max-w-208.25 p-6"
    >
      <p class="text-[13px] text-muted-foreground">{t(props.updated)}</p>
      <p class="mt-4 text-sm/5.25 whitespace-pre-line">
        {t(props.intro, values())}
      </p>
      <For each={props.sections}>
        {(section) => (
          <section class="mt-8">
            <h2 class="mb-2 text-base/5 font-extrabold">
              {t(section.title, values())}
            </h2>
            <p class="text-sm/5.25 whitespace-pre-line">
              {t(section.body, values())}
            </p>
            <Show when={section.link}>
              {(link) => (
                <a
                  href={href(link().path)}
                  class="text-sm/5.25 underline underline-offset-2"
                >
                  {t(link().key)}
                </a>
              )}
            </Show>
          </section>
        )}
      </For>
    </Card>
  );
}
