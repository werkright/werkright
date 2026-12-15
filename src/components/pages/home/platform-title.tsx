import { useT } from "@/i18n";
import { Container } from "@/components/layout/container";

export function PlatformTitle() {
  const t = useT();
  return (
    <Container as="section" class="pt-28">
      <h2 class="font-display text-[56px] leading-[0.95] font-bold uppercase sm:text-[88px]">
        {t("HOME.PLATFORM_TOP")}
        <span
          class="ml-4 icon-[lucide--rocket] inline-block size-14 align-top"
          aria-hidden="true"
        />
        <br />
        {t("HOME.PLATFORM_BOTTOM")}
      </h2>
    </Container>
  );
}
