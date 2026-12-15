import { useSearchParams } from "@solidjs/router";
import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { buttonVariants } from "@/components/ui/button";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { SIGNIN_PROVIDERS } from "@/lib/config/constants";

/** Jobright's sign in modal as a page, each button starts that provider's flow in the API. */
export default function SignIn() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const [params] = useSearchParams<{ return_to: string }>();
  const back = () => params.return_to ?? href("/jobs");
  return (
    <div class="grid place-items-center py-10">
      <div class="flex w-full max-w-md flex-col gap-4 rounded-3xl bg-card p-8 ring-1 ring-foreground/10">
        <h2 class="mb-2 text-center text-2xl font-light">
          {t("SIGNIN.TITLE", { app: env.VITE_APP_NAME })}
        </h2>
        <Show
          when={collections.me()}
          fallback={
            <For each={SIGNIN_PROVIDERS}>
              {(provider) => (
                <a
                  // Sign in runs on the server, the router must not handle it.
                  rel="external"
                  href={`/auth/${provider.id}/login?return_to=${encodeURIComponent(back())}`}
                  class={[buttonVariants("outline", "lg"), "h-12! text-[15px]"]}
                >
                  <span class={[provider.icon, "size-5"]} aria-hidden="true" />
                  {t(provider.key)}
                </a>
              )}
            </For>
          }
        >
          {(me) => (
            <p class="text-center text-sm">
              {t("SIGNIN.SIGNED_IN", { name: me().name ?? me().email ?? "" })}
            </p>
          )}
        </Show>
        <p class="mt-2 text-center text-sm text-muted-foreground">
          {t("SIGNIN.TEXT")}
        </p>
        <a
          href={href("/jobs")}
          class={[buttonVariants("default", "lg"), "uppercase"]}
        >
          {t("SIGNIN.BROWSE")}
        </a>
      </div>
    </div>
  );
}
