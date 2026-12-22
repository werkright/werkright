import { getRequestEvent } from "@solidjs/web";

const CRAWLER =
  /bot|crawl|spider|slurp|preview|externalhit|headless|lighthouse|curl|wget|python|http-client|okhttp/i;

/** Whether a person's browser asked. Translations cost characters of a monthly free limit, crawlers get the original. */
export function isReader(): boolean {
  const agent = getRequestEvent()?.request.headers.get("user-agent") ?? "";
  return agent.startsWith("Mozilla/") && !CRAWLER.test(agent);
}
