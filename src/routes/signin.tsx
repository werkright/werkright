import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { buttonVariants } from "../components/ui/button";
import { useT, type MessageKey } from "../i18n";
import { useHref } from "../i18n/routing";

const providers: { icon: string; key: MessageKey }[] = [
  { icon: "icon-[logos--google-icon]", key: "SIGNIN.GOOGLE" },
  { icon: "icon-[lucide--github]", key: "SIGNIN.GITHUB" },
];

/** Jobright's sign in modal as a page. Accounts are not live yet, so the buttons say so. */
export default function SignIn() {
  const t = useT();
  const href = useHref();
  return (
    <div class="grid place-items-center py-10">
      <div class="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-card p-8 ring-1 ring-foreground/10">
        <h2 class="mb-2 text-center text-2xl font-light">
          {t("SIGNIN.TITLE", { app: env.VITE_APP_NAME })}
        </h2>
        <For each={providers}>
          {(provider) => (
            <button
              type="button"
              disabled
              class="relative flex h-12 items-center justify-center gap-3 rounded-lg text-[15px] font-medium ring-1 ring-foreground/10 disabled:cursor-not-allowed"
            >
              <span class={[provider.icon, "size-5"]} aria-hidden="true" />
              {t(provider.key)}
              <span class="absolute right-3 rounded-md bg-brand/15 px-1.5 text-[11px] font-medium">
                {t("SIGNIN.SOON")}
              </span>
            </button>
          )}
        </For>
        <p class="mt-2 text-center text-sm text-muted-foreground">
          {t("SIGNIN.TEXT")}
        </p>
        <a
          href={href("/jobs")}
          class={[buttonVariants("default", "lg"), "rounded-lg! uppercase"]}
        >
          {t("SIGNIN.BROWSE")}
        </a>
      </div>
    </div>
  );
}
