import { useNavigate } from "@solidjs/router";
import { createSignal, onSettled } from "solid-js";
import { AppPage } from "@/components/layout/app/app-page";
import { AccountSettings } from "@/components/pages/settings/account-settings";
import { AppearanceSettings } from "@/components/pages/settings/appearance-settings";
import { DataSettings } from "@/components/pages/settings/data-settings";
import { LanguageSettings } from "@/components/pages/settings/language-settings";
import { PlanSettings } from "@/components/pages/settings/plan-settings";
import { SettingsNav } from "@/components/pages/settings/settings-nav";
import { SettingsHeading } from "@/components/pages/settings/settings-row";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { SETTINGS_TAB_VALUES } from "@/lib/config/constants";

/** Jobright's settings modal laid out as a page, nav on the left, the chosen pane on the right. */
export default function Settings() {
  const t = useT();
  const href = useHref();
  const navigate = useNavigate();
  const search = useRouteSearch(searches["/settings"]);
  // The tabs are a row on phones, their arrow keys and what a screen reader says follow.
  const [wide, setWide] = createSignal(true);
  onSettled(() => {
    const query = window.matchMedia("(min-width: 48rem)");
    const follow = () => setWide(query.matches);
    follow();
    query.addEventListener("change", follow);
    return () => query.removeEventListener("change", follow);
  });
  return (
    <AppPage>
      <Card
        variant="flat"
        class="mx-auto w-full max-w-240 gap-0 rounded-3xl py-0 md:min-h-160"
      >
        <Tabs
          orientation={wide() ? "vertical" : "horizontal"}
          value={search().tab}
          onValueChange={(value) =>
            navigate(
              href("/settings", undefined, {
                tab: SETTINGS_TAB_VALUES.find((tab) => tab === value),
              }),
              { replace: true, scroll: false },
            )
          }
          class="flex-1 flex-col gap-0 md:flex-row"
        >
          <SettingsNav />
          <div class="flex-1 bg-surface px-6 py-8">
            <TabsContent value="appearance">
              <SettingsHeading title={t("SETTINGS.APPEARANCE")} />
              <AppearanceSettings />
              <LanguageSettings />
            </TabsContent>
            <TabsContent value="data">
              <SettingsHeading title={t("SETTINGS.DATA")} />
              <DataSettings />
            </TabsContent>
            <TabsContent value="account">
              <SettingsHeading title={t("SETTINGS.ACCOUNT")} />
              <AccountSettings />
            </TabsContent>
            <TabsContent value="plan">
              <SettingsHeading title={t("PLAN.TITLE")} />
              <PlanSettings code={search().code} />
            </TabsContent>
          </div>
        </Tabs>
      </Card>
    </AppPage>
  );
}
