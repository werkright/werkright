import { useLocale, useT } from "@/i18n";
import { isGap } from "@/lib/utils/admin";
import type { AdminCoverage } from "@/openapi";
import { AdminSection } from "./admin-section";
import { CoverageList } from "./coverage-list";
import { StatTile } from "./stat-tile";

/** What the sites have and we do not. */
export function CoveragePanel(props: { rows: AdminCoverage[] }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  const gaps = () => props.rows.filter(isGap);
  const missing = () =>
    gaps().reduce((sum, row) => sum + row.site - row.ours, 0);
  return (
    <>
      <div class="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
        <StatTile
          icon="icon-[lucide--circle-check]"
          label={t("ADMIN.COMPLETE")}
          value={number(props.rows.length - gaps().length)}
        >
          {t("ADMIN.OF_CHECKS", { n: props.rows.length })}
        </StatTile>
        <StatTile
          icon="icon-[lucide--circle-dashed]"
          label={t("ADMIN.GAPS")}
          value={number(gaps().length)}
        >
          {t("ADMIN.GAPS_NOTE")}
        </StatTile>
        <StatTile
          icon="icon-[lucide--search-x]"
          label={t("ADMIN.MISSED")}
          value={number(missing())}
        >
          {t("ADMIN.MISSED_NOTE")}
        </StatTile>
      </div>
      <AdminSection title={t("ADMIN.COVERAGE")} note={t("ADMIN.COVERAGE_NOTE")}>
        <CoverageList rows={props.rows} />
      </AdminSection>
    </>
  );
}
