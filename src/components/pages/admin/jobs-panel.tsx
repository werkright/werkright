import { useLocale, useT } from "@/i18n";
import type { AdminStats } from "@/openapi";
import { AdminSection } from "./admin-section";
import { NewJobsChart } from "./new-jobs-chart";
import { PayBars } from "./pay-bars";
import { StatTile } from "./stat-tile";

/** The stock of jobs, what came and went and how many carry pay. */
export function JobsPanel(props: { stats: AdminStats }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <>
      <div class="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatTile
          icon="icon-[lucide--briefcase]"
          label={t("ADMIN.JOBS")}
          value={number(props.stats.shown)}
        >
          {t("ADMIN.SHOWN_NOTE")}
        </StatTile>
        <StatTile
          icon="icon-[lucide--layers]"
          label={t("ADMIN.ALL_ADS")}
          value={number(props.stats.open)}
        >
          {t("ADMIN.ALL_ADS_NOTE")}
        </StatTile>
        <StatTile
          icon="icon-[lucide--refresh-cw]"
          label={t("ADMIN.OLD_RULES")}
          value={number(props.stats.old_rules)}
        >
          {t("ADMIN.OLD_RULES_NOTE")}
        </StatTile>
        <StatTile
          icon="icon-[lucide--database]"
          label={t("ADMIN.DATABASE")}
          value={`${(props.stats.database_bytes / 1e9).toLocaleString(locale(), { maximumFractionDigits: 1 })} GB`}
        >
          {t("ADMIN.DATABASE_NOTE")}
        </StatTile>
      </div>
      <AdminSection title={t("ADMIN.DAYS")} note={t("ADMIN.DAYS_NOTE")}>
        <NewJobsChart days={props.stats.days} />
      </AdminSection>
      <AdminSection title={t("ADMIN.PAY")} note={t("ADMIN.PAY_NOTE")}>
        <PayBars rows={props.stats.pay} />
      </AdminSection>
    </>
  );
}
