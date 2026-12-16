import { For } from "solid-js";
import { useT } from "@/i18n";
import { LANDING_FAQ } from "@/lib/config/constants";
import { Container } from "@/components/layout/container";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";

/** Jobright's FAQ: centered uppercase title over grey rounded rows that open in place. */
export function FaqSection() {
  const t = useT();
  return (
    <Container class="max-w-[832px] pt-14 lg:pt-24">
      <h2 class="mx-auto max-w-120 text-center font-display text-[32px] leading-8 font-bold text-balance uppercase lg:text-5xl lg:leading-12">
        {t("HOME.FAQ_TITLE")}
      </h2>
      <div class="mt-6 flex flex-col gap-2 lg:mt-12">
        <For each={LANDING_FAQ}>
          {(item) => (
            <Collapsible class="rounded-2xl bg-foreground/4 p-4 lg:p-5">
              <CollapsibleTrigger class="group/faq flex w-full items-center justify-between gap-4 text-left text-[13px] leading-4 font-semibold lg:text-base lg:leading-6 lg:font-medium">
                {t(item.q)}
                <span
                  class="grid size-6 shrink-0 place-items-center rounded-full shadow-[inset_0_0_0_0.6px_var(--color-foreground)]"
                  aria-hidden="true"
                >
                  <span class="icon-[lucide--plus] size-4 transition-transform group-data-[panel-open]/faq:rotate-45" />
                </span>
              </CollapsibleTrigger>
              <CollapsibleContent class="pt-3 pr-10 text-[13px] leading-5 lg:text-sm lg:leading-6">
                {t(item.a)}
              </CollapsibleContent>
            </Collapsible>
          )}
        </For>
      </div>
    </Container>
  );
}
