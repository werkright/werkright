import { Show } from "solid-js";
import { useT } from "@/i18n";
import { PAGE_SIZE } from "@/lib/config/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function JobPager(props: {
  page: number;
  total: number;
  link: (page: number) => string;
}) {
  const t = useT();
  return (
    <nav class="flex justify-between py-4">
      <Show when={props.page > 1} fallback={<span />}>
        <a
          href={props.link(props.page - 1)}
          class={cn(buttonVariants({ variant: "chip", size: "chip" }))}
        >
          <span class="icon-[lucide--chevron-left] size-4" aria-hidden="true" />
          {t("PAGER.PREV")}
        </a>
      </Show>
      <Show when={props.page * PAGE_SIZE < props.total}>
        <a
          href={props.link(props.page + 1)}
          class={cn(buttonVariants({ variant: "chip", size: "chip" }))}
        >
          {t("PAGER.NEXT")}
          <span
            class="icon-[lucide--chevron-right] size-4"
            aria-hidden="true"
          />
        </a>
      </Show>
    </nav>
  );
}
