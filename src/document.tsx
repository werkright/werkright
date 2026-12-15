import type { ParentProps } from "solid-js";
import { HydrationScript, getRequestEvent } from "@solidjs/web";
import { isLocale } from "./i18n";
import { colorScheme, themeCookie } from "./lib/theme/theme";

export default function Document(props: ParentProps) {
  const first = new URL(
    getRequestEvent()?.request.url ?? "http://x/",
  ).pathname.split("/")[1];
  const scheme = colorScheme(themeCookie());
  return (
    <html
      lang={isLocale(first) ? first : "en"}
      style={scheme ? `color-scheme: ${scheme}` : undefined}
    >
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
        <HydrationScript />
      </head>
      <body>{props.children}</body>
    </html>
  );
}
