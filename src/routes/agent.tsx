import { Title } from "@solidjs/meta";
import { Show, createSignal } from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useT } from "@/i18n";
import { searches, useHref, useRouteSearch } from "@/i18n/routing";
import { approveAgent } from "@/lib/api/queries";
import { cn } from "@/lib/utils/cn";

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

/** The user approves a werkright agent, which then gets a one time code at its loopback address. */
export default function Agent() {
  const t = useT();
  const href = useHref();
  const collections = useCollections();
  const search = useRouteSearch(searches["/agent"]);
  const [state, setState] = createSignal<"ask" | "busy" | "done">("ask");
  const valid = () =>
    search().code_challenge.length === 43 &&
    loopback(search().redirect_uri) &&
    search().name !== "";
  const here = () =>
    href("/agent", undefined, {
      code_challenge: search().code_challenge,
      redirect_uri: search().redirect_uri,
      state: search().state,
      name: search().name,
    });

  const approve = async () => {
    setState("busy");
    const grant = await approveAgent({
      code_challenge: search().code_challenge,
      redirect_uri: search().redirect_uri,
      name: search().name,
    });
    const target = new URL(search().redirect_uri);
    target.searchParams.set("code", grant.code);
    target.searchParams.set("state", search().state);
    setState("done");
    window.location.assign(target.toString());
  };

  return (
    <div class="grid place-items-center px-4 py-10 sm:py-16">
      <Title>{`${t("AGENT.CONNECT_TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <Card class="w-full max-w-122 gap-4 rounded-3xl p-8 shadow-lg ring-0">
        <h2 class="text-center text-2xl/8 font-light">
          {t("AGENT.CONNECT_TITLE")}
        </h2>
        <Show
          when={valid()}
          fallback={
            <p class="text-center text-sm">{t("AGENT.CONNECT_INVALID")}</p>
          }
        >
          <Show
            when={collections.me()}
            fallback={
              <>
                <p class="text-center text-sm">{t("AGENT.CONNECT_SIGN_IN")}</p>
                <a
                  href={href("/signin", undefined, { return_to: here() })}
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
                <p class="text-center text-sm">{t("AGENT.CONNECT_DONE")}</p>
              }
            >
              <p class="text-center text-sm/5">
                {t("AGENT.CONNECT_TEXT", { name: search().name })}
              </p>
              <div class="flex justify-center gap-2">
                <a
                  href={href("/applications")}
                  class={cn(buttonVariants({ variant: "outline" }))}
                >
                  {t("AGENT.CONNECT_DENY")}
                </a>
                <Button
                  disabled={state() === "busy"}
                  onClick={() => void approve()}
                >
                  {t("AGENT.CONNECT_APPROVE")}
                </Button>
              </div>
            </Show>
          </Show>
        </Show>
      </Card>
    </div>
  );
}
