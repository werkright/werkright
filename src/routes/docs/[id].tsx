import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show } from "solid-js";
import { HelpArticle } from "@/components/pages/help/help-article";
import { localeOf, useLocale } from "@/i18n";
import { helpPage } from "@/lib/config/help";
import { helpText } from "@/lib/utils/help";
import NotFound from "@/routes/[...404]";

export const route = {
  preload: ({ params, location }) => {
    const locale = localeOf(location.pathname);
    const page = helpPage(params.id ?? "", locale);
    if (page) void helpText(page.id, locale);
  },
} satisfies RouteDefinition;

export default function Help(props: RouteProps<"/docs/:id">) {
  const locale = useLocale();
  return (
    <Show when={helpPage(props.params.id, locale())} fallback={<NotFound />}>
      {(page) => <HelpArticle page={page()} />}
    </Show>
  );
}
