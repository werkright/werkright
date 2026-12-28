import type { AdminCoverage, AdminSource, AdminStats } from "@/openapi";

/** Below this share of a site's own number something is missing, as in the weekly mail. */
const ENOUGH = 0.9;

export const share = (row: AdminCoverage) => row.ours / Math.max(1, row.site);
export const isGap = (row: AdminCoverage) => share(row) < ENOUGH;
export const isTroubled = (source: AdminSource) =>
  source.health === "broken" || source.health === "stale";

/** What needs a look, the numbers at the sidebar's entries and on the overview. */
export const adminTodo = (stats: AdminStats) => ({
  sources: stats.sources.filter(isTroubled).length,
  gaps: stats.coverage.filter(isGap).length,
  suspects: stats.watch.suspects.length,
  reports: stats.reports.length,
});
