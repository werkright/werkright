import { useCollections } from "@/components/provider/state/collections-provider";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { SIGNIN_PROVIDERS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { Meta, Title } from "@solidjs/meta";
import { For, Show } from "solid-js";
import { env } from "virtual:solid-env/client";

/** Jobright's sign in modal as a page, each button starts that provider's flow in the API. */
export default function SignIn() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const search = useRouteSearch(searches["/signin"]);
  // Only a page of this site, the address comes from the link.
  const back = () =>
    /^\/(?![\\/\s])/.test(search().return_to)
      ? search().return_to
      : href("/jobs");
  return (
    <div class="grid place-items-center py-10 sm:py-16">
      <Title>{`${t("TOP.SIGN_IN")} · ${env.VITE_APP_NAME}`}</Title>
      <Meta property="og:title" content={t("TOP.SIGN_IN")} />
      <Card class="w-full max-w-122 gap-3 rounded-3xl p-8 shadow-lg ring-0">
        <h1 class="mb-5 text-center text-2xl/8 font-light">
          {t("SIGNIN.TITLE")} <b class="font-bold">{env.VITE_APP_NAME}</b>
        </h1>
        <Show
          when={collections.me()}
          fallback={
            <>
              <Show when={search().error}>
                <p role="alert" class="text-center text-sm text-destructive">
                  {t("SIGNIN.FAILED")}
                </p>
              </Show>
              <For each={SIGNIN_PROVIDERS}>
                {(provider) => (
                  <a
                    // Sign in runs on the server, the router must not handle it.
                    rel="external"
                    href={`/auth/${provider.id}/login?return_to=${encodeURIComponent(back())}`}
                    class={cn(
                      buttonVariants({ variant: "outline", size: "provider" }),
                    )}
                  >
                    <span
                      class={[provider.icon, "size-5"]}
                      aria-hidden="true"
                    />
                    {t(provider.key)}
                  </a>
                )}
              </For>
              <div class="my-2 text-center text-xs text-muted-foreground uppercase">
                {t("SIGNIN.OR")}
              </div>
            </>
          }
        >
          {(me) => (
            <p class="mb-2 text-center text-sm wrap-anywhere">
              <Show
                when={me().name ?? me().email}
                fallback={t("SIGNIN.SIGNED_IN_PLAIN")}
              >
                {(name) => t("SIGNIN.SIGNED_IN", { name: name() })}
              </Show>
            </p>
          )}
        </Show>
        <a
          href={collections.me() ? back() : href("/jobs")}
          class={cn(
            buttonVariants({ size: "provider" }),
            "font-bold uppercase",
          )}
        >
          {t(
            collections.me() && back() !== href("/jobs")
              ? "SIGNIN.CONTINUE"
              : "SIGNIN.BROWSE",
          )}
        </a>
        <Show when={!collections.me()}>
          <p class="mt-4 rounded-lg px-4 py-3 text-center text-sm/5 shadow-[inset_0_0_0_1px_var(--color-input)]">
            {t("SIGNIN.TEXT")}
          </p>
        </Show>
      </Card>
    </div>
  );
}
