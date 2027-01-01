import tailwindcss from "@tailwindcss/vite";
import { fileRoutes } from "filesystem-routing/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";
import { fontless } from "fontless";

export default defineConfig({
  plugins: [
    solid({
      // Share images are drawn from plain elements (ogwrap), not from Solid components.
      exclude: /\/src\/og\//,
      // dist/server/server.js exports handleRequest, scripts/compile.ts serves it with Bun.serve.
      start: {
        middleware: "./src/middleware.ts",
        app: "./src/app.tsx",
        document: "./src/document.tsx",
        // One settled document instead of a streamed shell, so a page never shows its loading spinner on load
        // and a gone job can still answer 404. The API answers in milliseconds, the wait before the first byte is small.
        renderMode: "async",
      },
      ssr: true,
      // Registers the router as single-flight collector, so a mutation returns the refreshed queries.
      serverFunctions: { serverSetup: "./src/server-config.ts" },
      // Also compile the `?pick=` route modules fileRoutes emits.
      extensions: [".jsx", ".tsx"],
    }),
    // Route modules may export POST and friends, the server answers them (src/routes/api).
    fileRoutes({ types: true, httpMethods: true }),
    tailwindcss(),
    // next/font for Vite: serves the installed fontsource files, preloads the latin faces and adds
    // metric matched fallback faces so the swap to the web font moves nothing. No network at build.
    fontless({
      provider: "npm",
      defaults: {
        subsets: ["latin", "latin-ext"],
        styles: ["normal"],
        preload: { subsets: ["latin"], styles: ["normal"] },
        // Arial and its metric twin Liberation Sans first, like next/font. Their widths track
        // Inter and Titillium closely enough that headlines wrap the same before and after the swap.
        fallbacks: [
          "Arial",
          "Liberation Sans",
          "Arimo",
          "Helvetica Neue",
          "Segoe UI",
          "Noto Sans",
        ],
      },
      families: [
        {
          name: "Inter Variable",
          providerOptions: {
            npm: { package: "@fontsource-variable/inter", file: "wght.css" },
          },
        },
        {
          name: "Titillium Web",
          weights: [400, 600, 700],
          providerOptions: { npm: { package: "@fontsource/titillium-web" } },
        },
      ],
    }),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 3000 },
  // Only src/og still holds JSX when it gets here, Solid compiles its own.
  oxc: { jsx: { runtime: "automatic", importSource: "ogwrap" } },
  build: { target: "esnext", assetsInlineLimit: 0 },
  environments: {
    client: {
      build: {
        rolldownOptions: {
          output: {
            // What several pages share goes into one file. A job page named 61 files, and Google spent four of five
            // visits on them instead of on jobs (2027-01-01).
            codeSplitting: {
              groups: [{ name: "shared", minShareCount: 3 }],
            },
          },
        },
      },
    },
  },
});
