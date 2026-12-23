import { env } from "virtual:solid-env/client";

/** Name and icons for a home screen. */
export const GET = () =>
  Response.json(
    {
      name: env.VITE_APP_NAME,
      short_name: env.VITE_APP_NAME,
      start_url: "/",
      display: "browser",
      background_color: "#fafafa",
      theme_color: "#00f0a0",
      icons: [192, 512].map((size) => ({
        src: `/icon-${size}.png`,
        sizes: `${size}x${size}`,
        type: "image/png",
      })),
    },
    {
      headers: {
        "content-type": "application/manifest+json",
        "cache-control": "public, max-age=3600",
      },
    },
  );
