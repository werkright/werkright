import { env } from "virtual:solid-env/client";
import { useHref } from "@/i18n/routing";

export function BrandMark() {
  return (
    <span class="grid size-9 shrink-0 place-items-center rounded-xl bg-brand font-display text-xl font-bold text-brand-foreground">
      {env.VITE_APP_NAME.charAt(0)}
    </span>
  );
}

/** The mark alone as the home link, for the icon rail and phones. */
export function LogoMark(props: { class?: string }) {
  const href = useHref();
  return (
    <a href={href("/")} class={props.class} aria-label={env.VITE_APP_NAME}>
      <BrandMark />
    </a>
  );
}
