import { createEffect, createSignal, type Accessor } from "solid-js";
import { useLocale } from "@/i18n";
import { getTranslation } from "@/lib/api/queries";
import type { JobDetail, Translation } from "@/openapi";

/** The English text of a German job for an English visitor, once the page is open, null when there is none. */
export function useTranslation(
  job: Accessor<JobDetail>,
): Accessor<Translation | null | undefined> {
  const locale = useLocale();
  const [translation, setTranslation] = createSignal<Translation | null>();
  createEffect(
    () => (locale() === "en" && job().language === "de" ? job().id : undefined),
    (id) => {
      setTranslation(undefined);
      if (id === undefined) return;
      let current = true;
      getTranslation(id).then(
        (found) => {
          if (current) setTranslation(found);
        },
        () => {
          if (current) setTranslation(null);
        },
      );
      return () => {
        current = false;
      };
    },
  );
  return translation;
}
