import { For, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { Card } from "@/components/ui/card";
import { useT, type MessageKey } from "@/i18n";
import { getLegal } from "@/lib/api/queries";
import type { LegalSection } from "@/lib/types";

/** A legal text, the operator's identity filled in from the server's env. */
export function LegalDoc(props: {
  updated: MessageKey;
  intro: MessageKey;
  sections: LegalSection[];
}) {
  const t = useT();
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
    <Card role="article" class="mx-auto block max-w-3xl p-6 sm:p-10">
      <p class="text-muted-foreground">{t(props.updated)}</p>
      <p class="mt-4 leading-relaxed whitespace-pre-line">
        {t(props.intro, values())}
      </p>
      <For each={props.sections}>
        {(section) => (
          <section class="mt-8">
            <h2 class="mb-2 text-lg font-semibold">
              {t(section.title, values())}
            </h2>
            <p class="leading-relaxed whitespace-pre-line text-muted-foreground">
              {t(section.body, values())}
            </p>
          </section>
        )}
      </For>
    </Card>
  );
}
