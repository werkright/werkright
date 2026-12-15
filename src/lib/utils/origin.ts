import { getRequestEvent, isServer } from "@solidjs/web";

/**
 * The public origin of the current request. Behind Cloudflare and Traefik the
 * app sees plain http, the forwarded headers carry what the visitor used.
 */
export function requestOrigin(): string {
  if (!isServer) return location.origin;
  const request = getRequestEvent()?.request;
  if (!request) return "";
  const url = new URL(request.url);
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    url.protocol.slice(0, -1);
  const host =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    url.host;
  return `${proto}://${host}`;
}
