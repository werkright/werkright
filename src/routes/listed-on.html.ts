import { env } from "virtual:solid-env/client";
import { BADGES } from "@/lib/config/badges";
import { badgeRel } from "@/lib/utils/badge";

const escape = (text: string) =>
  text.replace(/[&<>"]/g, (sign) => `&#${sign.codePointAt(0)};`);

/** Every badge on one small page, for the directories whose checker gives up on the landing page. */
export const GET = () => {
  const links = BADGES.map((badge) => {
    const name = escape(badge.name);
    const data = Object.entries(badge.data ?? {})
      .map(([key, value]) => ` ${key}="${escape(value)}"`)
      .join("");
    const shown = badge.src
      ? `<img src="${escape(badge.src)}" alt="${name}" width="${badge.width}" height="24" loading="lazy">`
      : name;
    return `<a${data} href="${escape(badge.href)}" target="_blank" rel="${badgeRel(badge)}">${shown}</a>`;
  });
  const title = `${escape(env.VITE_APP_NAME)}, listed on`;
  return new Response(
    `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<style>body{margin:0 auto;max-width:72rem;padding:24px;font:14px system-ui,sans-serif;color-scheme:light dark}div{display:flex;flex-wrap:wrap;gap:16px;align-items:center}img{height:24px;width:auto}</style>
</head>
<body>
<h1><a href="/">${title}</a></h1>
<div>${links.join("\n")}</div>
</body>
</html>`,
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=3600",
      },
    },
  );
};
