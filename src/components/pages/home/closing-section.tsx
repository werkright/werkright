import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { Page } from "@/openapi/model";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function ClosingSection(props: { jobs: Page }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <Container
      as="section"
      class="flex flex-col items-center gap-4 py-28 text-center"
    >
      <div class="font-display text-[64px] leading-none font-bold sm:text-[88px]">
        {number(props.jobs.total)}+
      </div>
      <p class="text-lg">{t("HOME.CLOSING")}</p>
      <a
        href={href("/jobs")}
        class={cn(buttonVariants({ size: "xl" }), "mt-6")}
      >
        {t("HOME.CLOSING_CTA")}
      </a>
    </Container>
  );
}
