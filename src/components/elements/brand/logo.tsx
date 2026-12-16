import { env } from "virtual:solid-env/client";
import { useHref } from "@/i18n/routing";
import { BrandMark } from "./logo-mark";

export function Logo(props: { nameClass?: string }) {
  const href = useHref();
  return (
    <a
      href={href("/")}
      class="flex items-center gap-2"
      aria-label={env.VITE_APP_NAME}
    >
      <BrandMark />
      <span
        class={[
          "font-display text-[26px] leading-none font-bold tracking-tight",
          props.nameClass,
        ]}
      >
        {env.VITE_APP_NAME}
      </span>
    </a>
  );
}
