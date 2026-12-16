// The router lives in its own module so src/App.tsx (render) and
// src/server-config.ts (single-flight collector) share one instance.
import { pageRoutes } from "virtual:file-routes";
import {
  createRouter,
  eagerPreload,
  intentPreload,
  pendingLinks,
} from "@solidjs/router";
import { fileRoutes } from "@solidjs/router/fs";
import { localizedPatterns } from "./i18n/routing";

// eagerPreload loads every linked route's code when the browser is idle, intentPreload
// fetches a link's data on hover, focus or touch, pendingLinks marks the clicked link
// with data-pending until the page lands, so a click shows feedback at once.
export const Router = createRouter({
  // Every page is served under each locale with its own translated path.
  routes: fileRoutes(pageRoutes).map((route) => ({
    ...route,
    path: localizedPatterns(route.path),
  })),
  preloadLinks: [eagerPreload({ all: true }), intentPreload()],
  links: pendingLinks,
});
