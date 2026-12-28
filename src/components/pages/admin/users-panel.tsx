import { Loading } from "solid-js";
import { Spinner } from "@/components/elements/feedback/spinner";
import { useLocale, useT } from "@/i18n";
import type { AdminStats } from "@/openapi";
import { AdminSection } from "./admin-section";
import { IncomeTile } from "./income-tile";
import { FailedForms } from "./failed-forms";
import { InviteCodes } from "./invite-codes";
import { StatTile } from "./stat-tile";
import { UsersTable } from "./users-table";
import { VisitsChart } from "./visits-chart";
import { Suggestions } from "./suggestions";
import { WantedSites } from "./wanted-sites";

/** How many use the site and where the agent let them down. */
export function UsersPanel(props: { stats: AdminStats }) {
  const t = useT();
  const locale = useLocale();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <>
      <div class="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatTile
          icon="icon-[lucide--users-round]"
          label={t("ADMIN.USERS")}
          value={number(props.stats.users.total)}
        >
          {t("ADMIN.USERS_NOTE", { n: number(props.stats.users.new_week) })}
        </StatTile>
        <IncomeTile users={props.stats.users} />
        <StatTile
          icon="icon-[lucide--list-checks]"
          label={t("ADMIN.APPLICATIONS")}
          value={number(props.stats.users.applications)}
        >
          {t("ADMIN.APPLICATIONS_NOTE", {
            n: number(props.stats.users.agent_applies_week),
          })}
        </StatTile>
        <StatTile
          icon="icon-[lucide--bookmark]"
          label={t("ADMIN.SEARCHES")}
          value={number(props.stats.users.saved_searches)}
        >
          {t("ADMIN.SEARCHES_NOTE")}
        </StatTile>
      </div>
      <AdminSection title={t("ADMIN.VISITS")} note={t("ADMIN.VISITS_NOTE")}>
        <VisitsChart visits={props.stats.visits} />
      </AdminSection>
      <AdminSection title={t("ADMIN.ACCOUNTS")} note={t("ADMIN.ACCOUNTS_NOTE")}>
        <Loading fallback={<Spinner />}>
          <UsersTable />
        </Loading>
      </AdminSection>
      <AdminSection title={t("ADMIN.INVITES")} note={t("ADMIN.INVITES_NOTE")}>
        <Loading fallback={<Spinner />}>
          <InviteCodes />
        </Loading>
      </AdminSection>
      <AdminSection
        title={t("ADMIN.SUGGESTIONS")}
        note={t("ADMIN.SUGGESTIONS_NOTE")}
      >
        <Suggestions suggestions={props.stats.suggestions} />
      </AdminSection>
      <div class="grid items-start gap-4 lg:grid-cols-2">
        <AdminSection title={t("ADMIN.REPORTS")} note={t("ADMIN.FORMS_NOTE")}>
          <FailedForms reports={props.stats.reports} />
        </AdminSection>
        <AdminSection title={t("ADMIN.MISSING")} note={t("ADMIN.MISSING_NOTE")}>
          <WantedSites sites={props.stats.missing} />
        </AdminSection>
      </div>
    </>
  );
}
