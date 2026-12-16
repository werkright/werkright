import type { StartRequestEvent } from "@solidjs/vite-plugin";
import { getRequestEvent, type RequestEvent } from "@solidjs/web";

// The start handler adds the mutable response head, the base RequestEvent type does not know it.
function isStartEvent(
  event: RequestEvent | undefined,
): event is StartRequestEvent {
  return event !== undefined && "response" in event;
}

/** Sets the HTTP status of the page being rendered on the server, a no op in the browser. */
export function setResponseStatus(status: number) {
  const event = getRequestEvent();
  if (isStartEvent(event) && !event.response.committed)
    event.response.status = status;
}
