import { micromark } from "micromark";
import type { Locale } from "@/i18n";
import {
  localizedHref,
  staticPathname,
  type StaticPathname,
} from "@/i18n/routing";
import { HELP_PAGES } from "@/lib/config/help";

const FILES = import.meta.glob<string>("/src/content/help/*.md", {
  query: "?raw",
  import: "default",
});

/** The Markdown of a help page, loaded with the page alone. */
export async function helpText(id: string, locale: Locale): Promise<string> {
  const load = FILES[`/src/content/help/${id}.${locale}.md`];
  if (!load) throw new Error(`no help text ${id} in ${locale}`);
  return load();
}

const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** The headings of a text, for the outline beside it. */
export const helpOutline = (text: string) =>
  [...text.matchAll(/^## (.+)$/gm)].map(([, heading = ""]) => ({
    id: anchor(heading),
    heading,
  }));

/** `help:<id>` leads to a help page, a path of ours to the same page in the reader's language. */
function target(href: string, locale: Locale): string {
  const page = HELP_PAGES.find((p) => href === `help:${p.id}`);
  if (page)
    return localizedHref(locale, "/docs/:id", { id: page.slug[locale] });
  const path: StaticPathname | undefined = staticPathname(href);
  return path ? localizedHref(locale, path) : href;
}

export const helpHtml = (text: string, locale: Locale) =>
  // Only our own texts come here, micromark would drop the unknown help: scheme otherwise.
  micromark(text, { allowDangerousProtocol: true })
    .replace(
      /<h2>(.*?)<\/h2>/g,
      (_, heading: string) => `<h2 id="${anchor(heading)}">${heading}</h2>`,
    )
    .replace(/<a href="([^"]+)"/g, (_, href: string) =>
      href.startsWith("http")
        ? `<a href="${href}" target="_blank" rel="noopener"`
        : `<a href="${target(href, locale)}"`,
    );
