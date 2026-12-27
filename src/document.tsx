import { For, type ParentProps } from "solid-js";
import { HydrationScript, getRequestEvent } from "@solidjs/web";
import { localeOf } from "./i18n";
import { colorScheme, themeCookie } from "./lib/theme/theme";
import { preloads } from "fontless/runtime";
import temporal from "../node_modules/temporal-polyfill/global.js?url";

/** Safari has Temporal since 27.3. It has to be there before the page's modules run, a classic script waits for it, and gone again before hydration walks the head. */
const TEMPORAL = `globalThis.Temporal||document.write('<script src="${temporal}" onload="this.remove()"><\\/script>')`;

export default function Document(props: ParentProps) {
  const locale = localeOf(
    new URL(getRequestEvent()?.request.url ?? "http://x/").pathname,
  );
  const scheme = colorScheme(themeCookie());
  return (
    <html lang={locale} style={scheme ? `color-scheme: ${scheme}` : undefined}>
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        {/* oxlint-disable-next-line solid/no-innerhtml -- our own constant */}
        <script innerHTML={TEMPORAL} />
        <For each={preloads}>{(attrs) => <link {...attrs} />}</For>
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
