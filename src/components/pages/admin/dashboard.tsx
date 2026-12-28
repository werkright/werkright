import { Show, onSettled } from "solid-js";
import { revalidate } from "@solidjs/router";
import { useLocale, useT } from "@/i18n";
import { getAdminStats } from "@/lib/api/queries";
import { ago } from "@/lib/utils/format";
import type { AdminStats } from "@/openapi";
import { AdminSection } from "./admin-section";
import { CoverageList } from "./coverage-list";
import { DaysChart } from "./days-chart";
import { FormLists } from "./form-lists";
import { PayTable } from "./pay-table";
import { SourcesTable } from "./sources-table";
import { StatTile } from "./stat-tile";
import { WatchPanel } from "./watch-panel";

const RELOAD = 60_000;

/** What the operator watches, new jobs, sources, gaps, pay and use of the site. Reads itself again every minute. */
export function Dashboard(props: { stats: AdminStats }) {
  const t = useT();
  const locale = useLocale();
  onSettled(() => {
    const timer = setInterval(() => {
      if (!document.hidden) void revalidate(getAdminStats.key);
    }, RELOAD);
    return () => clearInterval(timer);
  });
  const number = (n: number) => n.toLocaleString(locale());
  const latest = () => props.stats.days.at(-1);
  const troubled = () =>
    props.stats.sources.filter(
      (source) => source.health === "broken" || source.health === "stale",
    ).length;
  return (
    <div class="mx-auto flex w-full max-w-6xl flex-col gap-4">
      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile label={t("ADMIN.JOBS")} value={number(props.stats.shown)}>
          {t("ADMIN.JOBS_NOTE", { n: number(props.stats.open) })}
        </StatTile>
        <StatTile
          label={t("ADMIN.NEW_TODAY")}
          value={number(latest()?.new ?? 0)}
        >
          {t("ADMIN.CLOSED_TODAY", { n: number(latest()?.closed ?? 0) })}
        </StatTile>
        <StatTile label={t("ADMIN.TROUBLED")} value={number(troubled())}>
          {t("ADMIN.OF_SOURCES", { n: props.stats.sources.length })}
        </StatTile>
        <StatTile
          label={t("ADMIN.USERS")}
          value={number(props.stats.users.total)}
        >
          {t("ADMIN.USERS_NOTE", {
            n: props.stats.users.new_week,
            pro: props.stats.users.pro,
          })}
        </StatTile>
        <StatTile
          label={t("ADMIN.APPLICATIONS")}
          value={number(props.stats.users.applications)}
        >
          {t("ADMIN.APPLICATIONS_NOTE", {
            n: number(props.stats.users.agent_applies_week),
          })}
        </StatTile>
        <StatTile
          label={t("ADMIN.SEARCHES")}
          value={number(props.stats.users.saved_searches)}
        >
          {t("ADMIN.SEARCHES_NOTE")}
        </StatTile>
        <StatTile
          label={t("ADMIN.DATABASE")}
          value={`${(props.stats.database_bytes / 1e9).toLocaleString(locale(), { maximumFractionDigits: 1 })} GB`}
        >
          {t("ADMIN.DATABASE_NOTE")}
        </StatTile>
        <StatTile
          label={t("ADMIN.OLD_RULES")}
          value={number(props.stats.old_rules)}
        >
          {t("ADMIN.OLD_RULES_NOTE")}
        </StatTile>
      </div>
      <AdminSection title={t("ADMIN.WATCH")} note={t("ADMIN.WATCH_NOTE")}>
        <WatchPanel watch={props.stats.watch} />
      </AdminSection>
      <AdminSection title={t("ADMIN.DAYS")} note={t("ADMIN.DAYS_NOTE")}>
        <DaysChart days={props.stats.days} />
      </AdminSection>
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <AdminSection
          title={t("ADMIN.COVERAGE")}
          note={t("ADMIN.COVERAGE_NOTE")}
        >
          <CoverageList rows={props.stats.coverage} />
        </AdminSection>
        <AdminSection title={t("ADMIN.PAY")} note={t("ADMIN.PAY_NOTE")}>
          <PayTable rows={props.stats.pay} />
        </AdminSection>
      </div>
      <AdminSection title={t("ADMIN.SOURCES")} note={t("ADMIN.SOURCES_NOTE")}>
        <SourcesTable sources={props.stats.sources} />
      </AdminSection>
      <AdminSection title={t("ADMIN.FORMS")} note={t("ADMIN.FORMS_NOTE")}>
        <FormLists
          reports={props.stats.reports}
          missing={props.stats.missing}
        />
      </AdminSection>
      <p class="text-[13px] text-muted-foreground">
        <Show when={props.stats.counted_at} fallback={t("ADMIN.COUNTING")}>
          {(at) => <>{t("ADMIN.COUNTED", { ago: ago(at(), locale()) })}</>}
        </Show>
      </p>
    </div>
  );
}
