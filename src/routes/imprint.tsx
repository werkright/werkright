import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import { env } from "virtual:solid-env/client";
import { AppMain, AppPage } from "@/components/layout/app/app-page";
import { LegalDoc } from "@/components/pages/legal/legal-doc";
import { useT } from "@/i18n";
import { getLegal } from "@/lib/api/queries";
import { IMPRINT_SECTIONS } from "@/lib/config/constants";

export const route = {
  preload: () => void getLegal(),
} satisfies RouteDefinition;

export default function Imprint() {
  const t = useT();
  return (
    <>
      <Title>{`${t("IMPRINT.TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      {/* Linked from every page as the law requires, but not a search result for the owner's name. */}
      <Meta name="robots" content="noindex" />
      <AppPage>
        <AppMain>
          <LegalDoc
            updated="IMPRINT.UPDATED"
            intro="IMPRINT.INTRO"
            sections={IMPRINT_SECTIONS}
          />
        </AppMain>
      </AppPage>
    </>
  );
}
