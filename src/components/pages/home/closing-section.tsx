import { useLocale, useT } from "../../../i18n";
import { useHref } from "../../../i18n/routing";
import type { Page } from "../../../openapi/model";
import { container, pill } from "./classes";

export function ClosingSection(props: { jobs: Page }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const number = (n: number) => n.toLocaleString(locale());
  return (
    <section
      class={[container, "flex flex-col items-center gap-4 py-28 text-center"]}
    >
      <div class="font-display text-[64px] leading-none font-bold sm:text-[88px]">
        {number(props.jobs.total)}+
      </div>
      <p class="text-lg">{t("HOME.CLOSING")}</p>
      <a href={href("/jobs")} class={[pill, "mt-6 text-xl"]}>
        {t("HOME.CLOSING_CTA")}
      </a>
    </section>
  );
}
