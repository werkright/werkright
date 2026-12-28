import { env } from "virtual:solid-env/client";
import { useHref } from "@/i18n/routing";

/** The w of the logo in the text's colour, `public/icon.svg` is the same with its tile. */
export function BrandGlyph(props: { class?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="currentColor"
      class={props.class}
      aria-hidden="true"
    >
      <path d="M8 24.5h9.3l10.2 23h-9.3z" fill-opacity=".5" />
      <path d="M24.7 24.5H34l-6.5 23h-9.3z" />
      <path d="M24.7 24.5H34l10.5 23h-9.3z" fill-opacity=".5" />
      <path d="M47.2 16.5h9.3l-12 31h-9.3z" />
    </svg>
  );
}

export function BrandMark() {
  return (
    <span class="block size-9 shrink-0 rounded-[9px] bg-brand text-brand-foreground">
      <BrandGlyph />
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
