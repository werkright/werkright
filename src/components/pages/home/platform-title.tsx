import { useT } from "../../../i18n";
import { container } from "./classes";

export function PlatformTitle() {
  const t = useT();
  return (
    <section class={[container, "pt-28"]}>
      <h2 class="font-display text-[56px] leading-[0.95] font-bold uppercase sm:text-[88px]">
        {t("HOME.PLATFORM_TOP")}
        <span
          class="ml-4 icon-[lucide--rocket] inline-block size-14 align-top"
          aria-hidden="true"
        />
        <br />
        {t("HOME.PLATFORM_BOTTOM")}
      </h2>
    </section>
  );
}
