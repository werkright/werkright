import type {
  AdminCoverage,
  AdminServer,
  AdminSource,
  AdminStats,
} from "@/openapi";
import type { MessageKey } from "@/i18n";

/** Below this share of a site's own number something is missing, as in the weekly mail. */
const ENOUGH = 0.9;

export const share = (row: AdminCoverage) => row.ours / Math.max(1, row.site);
export const isGap = (row: AdminCoverage) => share(row) < ENOUGH;
export const isTroubled = (source: AdminSource) =>
  source.health === "broken" || source.health === "stale";

type Meter = {
  icon: string;
  key: MessageKey;
  unit: MessageKey;
  note: MessageKey;
  used: number;
  total: number;
  share: number;
  high: boolean;
};

const GB = 1e9;

/** The machine's limits with how far each is used, `high` from the share on that needs a look. */
export function serverMeters(server: AdminServer): Meter[] {
  const meter = (from: number, held: Omit<Meter, "share" | "high">): Meter => {
    const part = held.used / Math.max(1, held.total);
    return { ...held, share: part, high: part >= from };
  };
  return [
    meter(0.85, {
      icon: "icon-[lucide--hard-drive]",
      key: "ADMIN.DISK",
      unit: "ADMIN.GB_OF",
      note: "ADMIN.DISK_NOTE",
      used: server.disk_used / GB,
      total: server.disk_bytes / GB,
    }),
    meter(0.9, {
      icon: "icon-[lucide--memory-stick]",
      key: "ADMIN.MEMORY",
      unit: "ADMIN.GB_OF",
      note: "ADMIN.MEMORY_NOTE",
      used: server.memory_used / GB,
      total: server.memory_bytes / GB,
    }),
    meter(1.5, {
      icon: "icon-[lucide--cpu]",
      key: "ADMIN.LOAD",
      unit: "ADMIN.LOAD_OF",
      note: "ADMIN.LOAD_NOTE",
      used: server.load,
      total: server.cpus,
    }),
    meter(0.9, {
      icon: "icon-[lucide--arrow-left-right]",
      key: "ADMIN.SWAP",
      unit: "ADMIN.GB_OF",
      note: "ADMIN.SWAP_NOTE",
      used: server.swap_used / GB,
      total: server.swap_bytes / GB,
    }),
  ].filter((row) => row.total > 0);
}

/** What needs a look, the numbers at the sidebar's entries and on the overview. */
export const adminTodo = (stats: AdminStats) => ({
  sources: stats.sources.filter(isTroubled).length,
  gaps: stats.coverage.filter(isGap).length,
  suspects: stats.watch.suspects.length,
  reports: stats.reports.length,
  server: stats.server
    ? serverMeters(stats.server).filter((meter) => meter.high).length
    : 0,
});
