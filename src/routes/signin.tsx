import { Card } from "@/components/ui/card";
import { useSearchParams } from "@solidjs/router";
import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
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
      <Card class="w-full max-w-md gap-4 p-8">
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
                  class={cn(buttonVariants({ variant: "outline", size: "lg" }))}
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
          class={cn(buttonVariants({ size: "lg" }), "uppercase")}
        >
          {t("SIGNIN.BROWSE")}
        </a>
      </Card>
    </div>
  );
}
