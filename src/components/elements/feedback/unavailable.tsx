import { Title } from "@solidjs/meta";
import { useLocation } from "@solidjs/router";
import { env } from "virtual:solid-env/client";
import type { StartRequestEvent } from "@solidjs/vite-plugin";
import { getRequestEvent, type RequestEvent } from "@solidjs/web";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { AppPage } from "@/components/layout/app/app-page";
import { useT } from "@/i18n";

const isStartEvent = (
  event: RequestEvent | undefined,
): event is StartRequestEvent => event !== undefined && "response" in event;

/** A page whose API read failed (busy, timed out, down), unlike a missing job, answers 503 and offers a retry, 429 when the visitor's address read too much. */
export function Unavailable(props: { tooMany?: boolean }) {
  const t = useT();
  const location = useLocation();
  const event = getRequestEvent();
  // oxlint-disable-next-line solid/reactivity -- the status is written once, on the server
  if (isStartEvent(event)) event.response.status = props.tooMany ? 429 : 503;
  return (
    <AppPage>
      <Title>{`${t("UNAVAILABLE.TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <EmptyState
        icon="icon-[lucide--cloud-off]"
        title={t(
          props.tooMany ? "UNAVAILABLE.MANY_TITLE" : "UNAVAILABLE.TITLE",
        )}
        text={t(props.tooMany ? "UNAVAILABLE.MANY_TEXT" : "UNAVAILABLE.TEXT")}
        action={{
          href: location.pathname + location.search,
          label: t("UNAVAILABLE.RETRY"),
          // The router ignores a link to the page already open, this reloads it.
          rel: "external",
        }}
      />
    </AppPage>
  );
}
