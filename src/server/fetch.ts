import { getRequestEvent, markSafeError } from "@solidjs/web";
import * as v from "valibot";
import schema from "../../env";

/** The message of a read the API answered 404, the one failure that is the not found page. */
export const NOT_FOUND = "not found";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`api ${status}`);
  }
}

/** Whether the request comes with the API's session cookie. */
export const hasSession = () =>
  /(?:^|;\s*)session=/.test(
    getRequestEvent()?.request.headers.get("cookie") ?? "",
  );

/**
 * Orval's fetch mutator, server only: the browser never talks to the API directly. It reads the env
 * at call time through the same schema instead of importing virtual:solid-env/server, so browser
 * code may import types and enums from the generated `@/openapi`.
 */
export async function apiFetch<T>(url: string, init: RequestInit): Promise<T> {
  if (!import.meta.env.SSR)
    throw new Error("the API is only reachable from the server");
  const base = v.parse(schema.server.WR_API_URL, process.env.WR_API_URL);
  const res = await fetch(`${base}${url}`, {
    signal: AbortSignal.timeout(8000),
    ...init,
    headers: {
      accept: "application/json",
      // The visitor's session cookie, so /v1/me answers for them.
      cookie: getRequestEvent()?.request.headers.get("cookie") ?? "",
      ...init.headers,
    },
  });
  // Marked safe, else a production server function replaces the message.
  if (res.status === 404) throw markSafeError(new Error(NOT_FOUND));
  if (!res.ok) throw new ApiError(res.status);
  // 204 answers have no body.
  return JSON.parse((await res.text()) || "null");
}

/** An employer's logo from the API, null when it does not answer in time. */
export async function logoData(hash: string): Promise<Uint8Array | null> {
  const base = v.parse(schema.server.WR_API_URL, process.env.WR_API_URL);
  const res = await fetch(`${base}/logos/${encodeURIComponent(hash)}.png`, {
    signal: AbortSignal.timeout(3000),
  }).catch(() => null);
  return res?.ok ? res.bytes() : null;
}
