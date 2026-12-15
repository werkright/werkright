import { Show } from "solid-js";
import { useT } from "../../../i18n";
import { PAGE_SIZE } from "../../../lib/config/constants";
import { buttonVariants } from "../../ui/button";

export function JobPager(props: {
  page: number;
  total: number;
  link: (page: number) => string;
}) {
  const t = useT();
  return (
    <nav class="flex justify-between py-4 text-sm">
      <Show when={props.page > 1} fallback={<span />}>
        <a href={props.link(props.page - 1)} class={buttonVariants("outline")}>
          {t("PAGER.PREV")}
        </a>
      </Show>
      <Show when={props.page * PAGE_SIZE < props.total}>
        <a href={props.link(props.page + 1)} class={buttonVariants("outline")}>
          {t("PAGER.NEXT")}
        </a>
      </Show>
    </nav>
  );
}
