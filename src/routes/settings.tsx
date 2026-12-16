import { useLocation, useNavigate } from "@solidjs/router";
import { AppMain, AppPage } from "@/components/layout/app/app-page";
import { AccountSettings } from "@/components/pages/settings/account-settings";
import { AppearanceSettings } from "@/components/pages/settings/appearance-settings";
import { DataSettings } from "@/components/pages/settings/data-settings";
import { LanguageSettings } from "@/components/pages/settings/language-settings";
import { SettingsNav } from "@/components/pages/settings/settings-nav";
import { SettingsHeading } from "@/components/pages/settings/settings-row";
import { Card } from "@/components/ui/card";
import { Tabs, TabsContent } from "@/components/ui/tabs";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { SETTINGS_TABS } from "@/lib/config/constants";

/** Jobright's settings modal laid out as a page, nav on the left, the chosen pane on the right. */
export default function Settings() {
  const t = useT();
  const href = useHref();
  const location = useLocation();
  const navigate = useNavigate();
  const tab = () => {
    const wanted = new URLSearchParams(location.search).get("tab");
    return (
      SETTINGS_TABS.find((item) => item.value === wanted)?.value ??
      SETTINGS_TABS[0]?.value
    );
  };
  return (
    <AppPage>
      <AppMain>
        <Card
          variant="flat"
          class="mx-auto w-full max-w-240 gap-0 rounded-3xl py-0 md:min-h-160"
        >
          <Tabs
            orientation="vertical"
            value={tab()}
            onValueChange={(value) =>
              navigate(
                href("/settings", undefined, {
                  tab: typeof value === "string" ? value : undefined,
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
            </div>
          </Tabs>
        </Card>
      </AppMain>
    </AppPage>
  );
}
