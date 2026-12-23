import { Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { MAX_LISTED, PAGE_SIZE } from "@/lib/config/constants";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

export function JobPager(props: {
  page: number;
  total: number;
  /** The total stopped counting, a full page then means more follow. */
  capped: boolean;
  /** Jobs on this page. */
  shown: number;
  link: (page: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const last = () =>
    Math.max(1, Math.ceil(Math.min(props.total, MAX_LISTED) / PAGE_SIZE));
  const more = () =>
    props.page < last() ||
    (props.capped &&
      props.shown === PAGE_SIZE &&
      props.page * PAGE_SIZE < MAX_LISTED);
  return (
    <nav
      class="flex items-center justify-between py-4"
      aria-label={t("PAGER.LABEL")}
    >
      <Show when={props.page > 1} fallback={<span />}>
        <a
          href={props.link(
            props.shown ? props.page - 1 : Math.min(props.page - 1, last()),
          )}
          class={cn(buttonVariants({ variant: "chip", size: "chip" }))}
        >
          <span class="icon-[lucide--chevron-left] size-4" aria-hidden="true" />
          {t("PAGER.PREV")}
        </a>
      </Show>
      <Show when={props.shown > 0 && (props.page > 1 || more())}>
        <span class="text-[13px] text-muted-foreground tabular-nums">
          {props.capped
            ? t("PAGER.PAGE", { page: props.page })
            : t("PAGER.PAGE_OF", {
                page: props.page,
                last: last().toLocaleString(locale()),
              })}
        </span>
      </Show>
      <Show when={more()} fallback={<span />}>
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
