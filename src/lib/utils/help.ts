import { micromark } from "micromark";
import { gfmTable, gfmTableHtml } from "micromark-extension-gfm-table";
import type { Locale } from "@/i18n";
import {
  localizedHref,
  staticPathname,
  type StaticPathname,
} from "@/i18n/routing";
import { HELP_PAGES } from "@/lib/config/help";

const FILES = import.meta.glob<string>("/src/content/*/*.md", {
  query: "?raw",
  import: "default",
});

async function read(path: string): Promise<string> {
  const load = FILES[`/src/content/${path}.md`];
  if (!load) throw new Error(`no text ${path}`);
  return load();
}

/** The Markdown of a help page, loaded with the page alone. */
export const helpText = (id: string, locale: Locale) =>
  read(`help/${id}.${locale}`);

/** The Markdown of a page of its own, `src/content/pages/<id>.<locale>.md`. */
export const pageText = (id: string, locale: Locale) =>
  read(`pages/${id}.${locale}`);

/** How the texts look, on help pages and pages of their own. On phones a table's rows stand below each other. */
export const PROSE =
  "space-y-3 text-[15px]/6.5 wrap-anywhere [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border-l-3 [&_blockquote]:border-brand [&_blockquote]:pl-4 [&_code]:rounded [&_code]:bg-foreground/6 [&_code]:px-1 [&_code]:py-0.5 [&_code]:text-[13px] [&_h2]:scroll-mt-20 [&_h2]:pt-5 [&_h2]:text-xl/7 [&_h2]:font-bold [&_li]:mt-1.5 [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:bg-foreground/6 [&_pre]:p-3 [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_strong]:font-semibold [&_table]:w-full [&_table]:text-sm/5.5 [&_td]:align-top [&_th]:pr-4 [&_th]:pb-2 [&_th]:text-left [&_th]:font-semibold [&_tr]:border-t max-sm:[&_table,&_tbody,&_tr,&_td]:block max-sm:[&_td:first-child]:font-semibold max-sm:[&_thead]:hidden max-sm:[&_tr]:py-3 sm:[&_td]:py-2 sm:[&_td]:pr-4 sm:[&_thead_tr]:border-t-0 [&_ul]:list-disc [&_ul]:pl-5";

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
  micromark(text, {
    allowDangerousProtocol: true,
    extensions: [gfmTable()],
    htmlExtensions: [gfmTableHtml()],
  })
    .replace(
      /<h2>(.*?)<\/h2>/g,
      (_, heading: string) => `<h2 id="${anchor(heading)}">${heading}</h2>`,
    )
    .replace(/<a href="([^"]+)"/g, (_, href: string) =>
      href.startsWith("http")
        ? `<a href="${href}" target="_blank" rel="noopener"`
        : `<a href="${target(href, locale)}"`,
    );
