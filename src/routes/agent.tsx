import { Title } from "@solidjs/meta";
import { Show, createSignal } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { approveAgent } from "@/lib/api/queries";
import { cn } from "@/lib/utils/cn";

/** Where the phone app takes its code, the API knows the same address. */
const APP_REDIRECT = "com.werkright.app://signed-in";

/** Only the agent's own machine may receive the code, the API checks the same. */
function loopback(uri: string): boolean {
  if (!URL.canParse(uri)) return false;
  const url = new URL(uri);
  return (
    url.protocol === "http:" &&
    ["127.0.0.1", "[::1]", "localhost"].includes(url.hostname) &&
    url.port !== ""
  );
}

/** The user approves a werkright agent or the phone app, which then gets a one time code at its own address. */
export default function Agent() {
  const t = useT();
  const href = useHref();
  const signinHref = useSigninHref();
  const collections = useCollections();
  const search = useRouteSearch(searches["/agent"]);
  const [state, setState] = createSignal<"ask" | "busy" | "failed" | "done">(
    "ask",
  );
  const forApp = () => search().redirect_uri === APP_REDIRECT;
  const title = () => t(forApp() ? "AGENT.APP_TITLE" : "AGENT.CONNECT_TITLE");
  const valid = () =>
    search().code_challenge.length === 43 &&
    (forApp() ||
      (loopback(search().redirect_uri) && search().name.trim() !== ""));

  const answer = (params: Record<string, string>) => {
    const target = new URL(search().redirect_uri);
    for (const [key, value] of Object.entries(params))
      target.searchParams.set(key, value);
    target.searchParams.set("state", search().state);
    window.location.assign(target.toString());
  };

  const approve = async () => {
    setState("busy");
    try {
      const grant = await approveAgent({
        code_challenge: search().code_challenge,
        redirect_uri: search().redirect_uri,
        name: forApp() ? "app" : search().name,
      });
      setState("done");
      answer({ code: grant.code });
    } catch {
      setState("failed");
    }
  };

  return (
    <div class="grid place-items-center px-4 py-10 sm:py-16">
      <Title>{`${title()} · ${env.VITE_APP_NAME}`}</Title>
      <Card class="w-full max-w-122 gap-4 rounded-3xl p-8 shadow-lg ring-0">
        <h2 class="text-center text-2xl/8 font-light">{title()}</h2>
        <Show
          when={valid()}
          fallback={
            <>
              <p class="text-center text-sm text-balance">
                {t("AGENT.CONNECT_INVALID")}
              </p>
              <a
                href={href("/get-agent")}
                class={cn(buttonVariants({ variant: "outline" }))}
              >
                {t("GET_AGENT.TITLE")}
              </a>
            </>
          }
        >
          <Show
            when={collections.me()}
            fallback={
              <>
                <p class="text-center text-sm">
                  {t(forApp() ? "AGENT.APP_SIGN_IN" : "AGENT.CONNECT_SIGN_IN")}
                </p>
                <a
                  href={signinHref()}
                  class={cn(buttonVariants({ size: "provider" }))}
                >
                  {t("TOP.SIGN_IN")}
                </a>
              </>
            }
          >
            <Show
              when={state() !== "done"}
              fallback={
                <p class="text-center text-sm">
                  {t(forApp() ? "AGENT.APP_DONE" : "AGENT.CONNECT_DONE")}
                </p>
              }
            >
              <p class="text-center text-sm/5 wrap-anywhere">
                {forApp()
                  ? t("AGENT.APP_TEXT")
                  : t("AGENT.CONNECT_TEXT", {
                      name: search().name.trim().slice(0, 100),
                    })}
              </p>
              <Show when={state() === "failed"}>
                <p role="alert" class="text-center text-sm text-destructive">
                  {t("AGENT.CONNECT_FAILED")}{" "}
                  <a
                    // A full load, the page still holds the user of the session that may have ended.
                    rel="external"
                    href={signinHref()}
                    class="underline underline-offset-2"
                  >
                    {t("TOP.SIGN_IN")}
                  </a>
                </p>
              </Show>
              <div class="flex justify-center gap-2">
                <Button
                  variant="outline"
                  disabled={state() === "busy"}
                  onClick={() => answer({ error: "access_denied" })}
                >
                  {t("AGENT.CONNECT_DENY")}
                </Button>
                <Button
                  disabled={state() === "busy"}
                  onClick={() => void approve()}
                >
                  {t(forApp() ? "AGENT.APP_APPROVE" : "AGENT.CONNECT_APPROVE")}
                </Button>
              </div>
            </Show>
          </Show>
        </Show>
      </Card>
    </div>
  );
}
