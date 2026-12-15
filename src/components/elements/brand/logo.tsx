import { env } from "virtual:solid-env/client";
import { useHref } from "@/i18n/routing";

export function Logo() {
  const href = useHref();
  return (
    <a
      href={href("/")}
      class="flex items-center gap-2"
      aria-label={env.VITE_APP_NAME}
    >
      <span class="grid size-9 place-items-center rounded-xl bg-brand font-display text-xl font-bold text-brand-foreground">
        {env.VITE_APP_NAME.charAt(0)}
      </span>
      <span class="font-display text-[26px] leading-none font-bold tracking-tight">
        {env.VITE_APP_NAME}
      </span>
    </a>
  );
}
