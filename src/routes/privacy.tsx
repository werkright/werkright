import { Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { env } from "virtual:solid-env/client";
import { AppMain, AppPage } from "@/components/layout/app/app-page";
import { LegalDoc } from "@/components/pages/legal/legal-doc";
import { useT } from "@/i18n";
import { getLegal } from "@/lib/api/queries";
import { PRIVACY_SECTIONS } from "@/lib/config/constants";

export const route = {
  preload: () => void getLegal(),
} satisfies RouteDefinition;

export default function Privacy() {
  const t = useT();
  return (
    <>
      <Title>{`${t("PRIVACY.TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <AppPage>
        <AppMain>
          <LegalDoc
            updated="PRIVACY.UPDATED"
            intro="PRIVACY.INTRO"
            sections={PRIVACY_SECTIONS}
          />
        </AppMain>
      </AppPage>
    </>
  );
}
