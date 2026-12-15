import tailwindcss from "@tailwindcss/vite";
import { fileRoutes } from "filesystem-routing/vite";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import solid from "@solidjs/vite-plugin";

export default defineConfig({
  plugins: [
    solid({
      // dist/server/server.js exports handleRequest, scripts/compile.ts serves it with Bun.serve.
      start: {
        middleware: "./src/middleware.ts",
        app: "./src/app.tsx",
        document: "./src/document.tsx",
      },
      ssr: true,
      // Registers the router as single-flight collector, so a mutation returns the refreshed queries.
      serverFunctions: { serverSetup: "./src/server-config.ts" },
      // Also compile the `?pick=` route modules fileRoutes emits.
      extensions: [".jsx", ".tsx"],
    }),
    fileRoutes({ types: true }),
    tailwindcss(),
  ],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  server: { port: 3000 },
  build: { target: "esnext", assetsInlineLimit: 0 },
});
