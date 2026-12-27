import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useT, type MessageKey } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { FaqItem } from "@/lib/config/constants";
import { Container } from "@/components/layout/container";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/** Jobright's FAQ: centered uppercase title over grey rounded rows that open in place. */
export function FaqSection(props: { title: MessageKey; items: FaqItem[] }) {
  const t = useT();
  const href = useHref();
  return (
    <Container class="max-w-208 pt-14 lg:pt-24">
      <h2 class="mx-auto max-w-120 text-center font-display text-[32px]/8 font-bold text-balance uppercase lg:text-5xl/12">
        {t(props.title)}
      </h2>
      <div class="mt-6 flex flex-col gap-2 lg:mt-12">
        <For each={props.items}>
          {(item) => (
            <Collapsible class="rounded-2xl bg-foreground/4 p-4 lg:p-5">
              <CollapsibleTrigger class="group/faq flex w-full items-center justify-between gap-4 text-left text-[13px]/4 font-semibold lg:text-base/6 lg:font-medium">
                {t(item.q, { app: env.VITE_APP_NAME })}
                <span
                  class="grid size-6 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_0.6px_var(--color-foreground)]"
                  aria-hidden="true"
                >
                  <span class="icon-[lucide--plus] size-4 transition-transform group-data-panel-open/faq:rotate-45" />
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent hiddenUntilFound>
                {/* The hidden panel keeps its own padding, so it sits inside. */}
                <div class="pt-3 pr-10 text-[13px]/5 lg:text-sm/6">
                  {t(item.a, { app: env.VITE_APP_NAME })}
                  <Show when={item.link}>
                    {(link) => (
                      <a
                        href={href(link().path)}
                        class="mt-1 block w-fit underline"
                      >
                        {t(link().key)}
                      </a>
                    )}
                  </Show>
                </div>
              </CollapsibleContent>
            </Collapsible>
          )}
        </For>
      </div>
    </Container>
  );
}
