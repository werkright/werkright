import { env } from "virtual:solid-env/server";

/** Orval's fetch mutator. Server only, the browser never talks to the API directly. */
export async function apiFetch<T>(url: string, init: RequestInit): Promise<T> {
  const res = await fetch(`${env.WR_API_URL}${url}`, {
    ...init,
    headers: { accept: "application/json", ...init.headers },
  });
  if (res.status === 404) throw new Error("not found");
  if (!res.ok) throw new Error(`api ${res.status}`);
  return res.json();
}
