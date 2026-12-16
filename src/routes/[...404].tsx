import { Title } from "@solidjs/meta";
import { EmptyState } from "@/components/elements/feedback/empty-state";
import { AppMain, AppPage } from "@/components/layout/app/app-page";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { setResponseStatus } from "@/lib/utils/http";

export default function NotFound() {
  const t = useT();
  const href = useHref();
  setResponseStatus(404);
  return (
    <AppPage>
      <Title>{t("NOT_FOUND.TITLE")}</Title>
      <AppMain>
        <EmptyState
          icon="icon-[lucide--search-x]"
          title={t("NOT_FOUND.TITLE")}
          text={t("NOT_FOUND.TEXT")}
          action={{ href: href("/jobs"), label: t("NOT_FOUND.BACK") }}
        />
      </AppMain>
    </AppPage>
  );
}
