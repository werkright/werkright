import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import type { AdminStats } from "@/openapi";
import { AdminSection } from "./admin-section";
import { BusiestSources } from "./busiest-sources";
import { CoverageList } from "./coverage-list";
import { DaysChart } from "./days-chart";
import { StatTile } from "./stat-tile";
import { TodoList } from "./todo-list";

/** The first look, the main numbers, what needs a look and what came in. */
export function Overview(props: { stats: AdminStats }) {
  const t = useT();
  const href = useHref();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const latest = () => props.stats.days.at(-1);
  return (
    <>
      <div class="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatTile
          icon="icon-[lucide--briefcase]"
          label={t("ADMIN.JOBS")}
          value={number(props.stats.shown)}
        >
          {t("ADMIN.JOBS_NOTE", { n: number(props.stats.open) })}
        </StatTile>
        <StatTile
          icon="icon-[lucide--circle-plus]"
          label={t("ADMIN.NEW_TODAY")}
          value={number(latest()?.new ?? 0)}
        >
          {t("ADMIN.CLOSED_TODAY", { n: number(latest()?.closed ?? 0) })}
        </StatTile>
        <StatTile
          icon="icon-[lucide--users-round]"
          label={t("ADMIN.USERS")}
          value={number(props.stats.users.total)}
        >
          {t("ADMIN.USERS_NOTE", { n: number(props.stats.users.new_week) })}
        </StatTile>
        <StatTile
          icon="icon-[lucide--gem]"
          label={t("ADMIN.PRO")}
          value={number(props.stats.users.pro)}
        >
          {t("ADMIN.PRO_NOTE")}
        </StatTile>
      </div>
      <div class="grid gap-4 lg:grid-cols-3">
        <AdminSection
          title={t("ADMIN.DAYS")}
          note={t("ADMIN.DAYS_NOTE")}
          class="lg:col-span-2"
        >
          <DaysChart days={props.stats.days} />
        </AdminSection>
        <AdminSection title={t("ADMIN.TODO")}>
          <TodoList stats={props.stats} />
        </AdminSection>
      </div>
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <AdminSection
          title={t("ADMIN.BUSIEST")}
          more={{ href: href("/admin/sources"), label: t("ADMIN.ALL_SOURCES") }}
        >
          <BusiestSources sources={props.stats.sources} />
        </AdminSection>
        <AdminSection
          title={t("ADMIN.COVERAGE_PAGE")}
          more={{
            href: href("/admin/coverage"),
            label: t("ADMIN.ALL_COVERAGE"),
          }}
        >
          <CoverageList rows={props.stats.coverage} first={4} />
        </AdminSection>
      </div>
    </>
  );
}
