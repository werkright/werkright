import { Title } from "@solidjs/meta";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { setResponseStatus } from "@/lib/utils/http";

export default function NotFound() {
  const t = useT();
  const href = useHref();
  setResponseStatus(404);
  return (
    <div class="py-24 text-center">
      <Title>{t("NOT_FOUND.TITLE")}</Title>
      <h2 class="mb-4 text-2xl font-semibold tracking-tight">
        {t("NOT_FOUND.TITLE")}
      </h2>
      <a
        href={href("/jobs")}
        class={cn(buttonVariants({ variant: "outline" }))}
      >
        {t("NOT_FOUND.BACK")}
      </a>
    </div>
  );
}
