// The router lives in its own module so src/App.tsx (render) and
// src/server-config.ts (single-flight collector) share one instance.
import { pageRoutes } from "virtual:file-routes";
import { createRouter, intentPreload } from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { localizedPatterns } from "./i18n/routing";

// Link preloading is opt-in. intentPreload() is the hover/focus/touch
// strategy: resting on a link warms its code and runs its preload, which is
// what makes navigation feel instant once the data lives on the server.
export const Router = createRouter({
  // Every page is served under each locale with its own translated path.
  routes: fileRoutes(pageRoutes).map((route) => ({
    ...route,
    path: localizedPatterns(route.path),
  })),
  preloadLinks: intentPreload(),
});
