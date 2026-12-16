import { useT } from "@/i18n";
import { Container } from "@/components/layout/container";

export function PlatformTitle() {
  const t = useT();
  return (
    <Container as="section" class="pt-12 lg:pt-[123px]">
      <h2 class="text-center font-display text-[32px] leading-8 uppercase lg:text-left lg:text-[80px] lg:leading-20 lg:font-bold">
        {t("HOME.PLATFORM_TOP")}
        <span
          class="ml-3 icon-[lucide--rocket] hidden size-12 align-top lg:inline-block"
          aria-hidden="true"
        />
        <br />
        {t("HOME.PLATFORM_BOTTOM")}
      </h2>
    </Container>
  );
}
