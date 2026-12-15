import { AppearanceSettings } from "../components/pages/settings/appearance-settings";
import { DataSettings } from "../components/pages/settings/data-settings";
import { LanguageSettings } from "../components/pages/settings/language-settings";

/** Jobright keeps settings in a modal without theme or language. Ours is a page with both. */
export default function Settings() {
  return (
    <div class="mx-auto flex max-w-3xl flex-col gap-3">
      <AppearanceSettings />
      <LanguageSettings />
      <DataSettings />
    </div>
  );
}
