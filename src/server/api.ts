import { env } from "virtual:solid-env/server";

/** Reads from werkright-api. Server only, the browser never talks to the API directly. */
export async function apiGet<T>(path: string): Promise<T> {
  const r = await fetch(`${env.WR_API_URL}${path}`, {
    headers: { accept: "application/json" },
  });
  if (r.status === 404) throw new Error("not found");
  if (!r.ok) throw new Error(`api ${r.status}`);
  return r.json();
}
