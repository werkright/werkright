import tailwindcss from '@tailwindcss/vite';
import { fileRoutes } from 'filesystem-routing/vite';
import { defineConfig } from 'vite';
import solid from '@solidjs/vite-plugin';

export default defineConfig({
  plugins: [
    solid({
      // Streaming SSR with the plugin's own Node server (dist/server/node.js).
      start: { nodeServer: true, middleware: './src/middleware.ts', app: './src/app.tsx', document: './src/document.tsx' },
      ssr: true,
      // Registers the router as single-flight collector, so a mutation returns the refreshed queries.
      serverFunctions: { serverSetup: './src/server-config.ts' },
      // Also compile the `?pick=` route modules fileRoutes emits.
      extensions: ['.jsx', '.tsx'],
    }),
    fileRoutes({ types: true }),
    tailwindcss(),
  ],
  server: { port: 3000 },
  build: { target: 'esnext', assetsInlineLimit: 0 },
});
