import { Errored, For, Loading, createMemo } from "solid-js";
import { useT } from "@/i18n";
import { useHref, type StaticPathname } from "@/i18n/routing";
import { getAdminStats } from "@/lib/api/queries";
import { ADMIN_SECTIONS } from "@/lib/config/constants";
import { adminTodo } from "@/lib/utils/admin";
import { SidebarLink } from "./sidebar-link";
import { SidebarSection } from "./sidebar-section";

function Sections(props: {
  rail: boolean;
  counts?: Partial<Record<StaticPathname, number>>;
}) {
  return (
    <For each={ADMIN_SECTIONS}>
      {(section) => (
        <SidebarSection
          label={section.label}
          items={section.items}
          rail={props.rail}
          counts={props.counts}
        />
      )}
    </For>
  );
}

/** The same rows with how much needs a look on each page. */
function CountedSections(props: { rail: boolean }) {
  const stats = createMemo(() => getAdminStats());
  const counts = (): Partial<Record<StaticPathname, number>> => {
    const held = stats();
    if (!held) return {};
    const todo = adminTodo(held);
    return {
      "/admin/sources": todo.sources,
      "/admin/coverage": todo.gaps,
      "/admin/users": todo.reports,
      "/admin/activity": todo.suspects,
      "/admin/server": todo.server,
    };
  };
  return <Sections rail={props.rail} counts={counts()} />;
}

/** The operator's pages, with the way back to the site on top. */
export function AdminNav(props: { rail: boolean }) {
  const t = useT();
  const href = useHref();
  return (
    <>
      <SidebarLink
        href={href("/jobs")}
        icon="icon-[lucide--arrow-left]"
        label={t("ADMIN.BACK")}
        rail={props.rail}
      />
      <Errored fallback={<Sections rail={props.rail} />}>
        <Loading fallback={<Sections rail={props.rail} />}>
          <CountedSections rail={props.rail} />
        </Loading>
      </Errored>
    </>
  );
}
