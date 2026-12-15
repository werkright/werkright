import { getRequestEvent } from "@solidjs/web";
import { env } from "virtual:solid-env/server";

export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`api ${status}`);
  }
}

/** Orval's fetch mutator. Server only, the browser never talks to the API directly. */
export async function apiFetch<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${env.WR_API_URL}${url}`, {
    ...init,
    headers: {
      accept: "application/json",
      // The visitor's session cookie, so /v1/me answers for them.
      cookie: getRequestEvent()?.request.headers.get("cookie") ?? "",
      ...init.headers,
    },
  });
  if (res.status === 404) throw new Error("not found");
  if (!res.ok) throw new ApiError(res.status);
  // 204 answers have no body.
  return JSON.parse((await res.text()) || "null");
}
