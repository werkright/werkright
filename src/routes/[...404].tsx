import { Title } from "@solidjs/meta";
import type { StartRequestEvent } from "@solidjs/vite-plugin";
import { getRequestEvent, type RequestEvent } from "@solidjs/web";
import { env } from "virtual:solid-env/client";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { AppPage } from "@/components/layout/app/app-page";
import { useCurrentRoute } from "@/hooks/ui/use-current-route";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";

// getRequestEvent is typed without the response head that the start handler adds.
const isStartEvent = (
  event: RequestEvent | undefined,
): event is StartRequestEvent => event !== undefined && "response" in event;

export default function NotFound() {
  const t = useT();
  const href = useHref();
  const route = useCurrentRoute();
  // A missing page or job answers 404 so search engines drop it.
  const event = getRequestEvent();
  if (isStartEvent(event)) event.response.status = 404;
  return (
    <AppPage>
      <Title>{`${t("NOT_FOUND.TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <EmptyState
        icon="icon-[lucide--search-x]"
        // The header names an unknown address already, a missing job stands under the list's title.
        title={route.current() && t("NOT_FOUND.TITLE")}
        text={t("NOT_FOUND.TEXT")}
        action={{ href: href("/jobs"), label: t("NOT_FOUND.BACK") }}
      />
    </AppPage>
  );
}
