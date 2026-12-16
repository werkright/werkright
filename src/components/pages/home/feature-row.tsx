import type { JSX } from "@solidjs/web";
import type { ParentProps } from "solid-js";
import { useT, type MessageKey } from "@/i18n";
import { useHref, type StaticPathname } from "@/i18n/routing";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Text with a black pill on the left, a mint panel with a mockup on the right. */
export function FeatureRow(
  props: ParentProps<{
    title: MessageKey;
    text: MessageKey;
    cta: MessageKey;
    to: { path: StaticPathname } | { url: string };
  }>,
) {
  const t = useT();
  const href = useHref();
  const link = (): JSX.AnchorHTMLAttributes<HTMLAnchorElement> =>
    "url" in props.to
      ? { href: props.to.url, target: "_blank", rel: "noopener" }
      : { href: href(props.to.path) };
  return (
    <Container
      as="section"
      class="grid items-center gap-12 py-20 lg:grid-cols-[1fr_728px]"
    >
      <div>
        <h3 class="font-display text-[48px] leading-[1.05] font-semibold">
          {t(props.title)}
        </h3>
        <p class="mt-4 max-w-sm text-base leading-6">{t(props.text)}</p>
        <a {...link()} class={cn(buttonVariants({ size: "pill" }), "mt-16")}>
          {t(props.cta)}
        </a>
      </div>
      <div class="grid h-[546px] place-items-center overflow-hidden rounded-[32px] bg-panel">
        {props.children}
      </div>
    </Container>
  );
}
