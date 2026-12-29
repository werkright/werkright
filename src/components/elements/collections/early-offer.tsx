import { revalidate } from "@solidjs/router";
import {
  Errored,
  Loading,
  Match,
  Switch,
  createMemo,
  createSignal,
  onSettled,
} from "solid-js";
import { env } from "virtual:solid-env/client";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getPlan, redeemPlanCode } from "@/lib/api/queries";
import { EARLY_OFFER_STORAGE_KEY } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { formatDay } from "@/lib/utils/format";
import type { Plan } from "@/openapi";

/** Offers the first users Pro for free and asks what they miss, until they take it or close the note. */
export function EarlyOffer() {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const collections = useCollections();
  const plan = createMemo(() =>
    collections.me() ? getPlan(false) : undefined,
  );
  const [open, setOpen] = createSignal(false);
  onSettled(() => void setOpen(!localStorage.getItem(EARLY_OFFER_STORAGE_KEY)));
  const [started, setStarted] = createSignal<Plan>();
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const close = () => {
    localStorage.setItem(EARLY_OFFER_STORAGE_KEY, "1");
    setOpen(false);
  };
  const start = async (code: string) => {
    if (busy()) return;
    setBusy(true);
    setFailed(false);
    try {
      setStarted(await redeemPlanCode(code));
      void revalidate(getPlan.key);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  const feedback = () => (
    <a
      href={href("/contact")}
      class={cn(buttonVariants({ variant: "chip", size: "chip" }))}
    >
      {t("EARLY.FEEDBACK")}
    </a>
  );
  return (
    <Errored fallback={null}>
      <Loading fallback={null}>
        <Switch>
          <Match when={started()}>
            {(now) => (
              <Card
                variant="flat"
                role="status"
                class="mb-4 gap-3 p-4 text-[13px]/5"
              >
                <p>
                  {t("EARLY.STARTED", {
                    app: env.VITE_APP_NAME,
                    date: formatDay(now().gift_until ?? "", locale()),
                  })}
                </p>
                <div>{feedback()}</div>
              </Card>
            )}
          </Match>
          <Match when={open() && plan()?.offer}>
            {(offer) => (
              <Card variant="flat" class="mb-4 gap-3 p-4 text-[13px]/5">
                <div class="flex items-start gap-3">
                  <div class="flex-1">
                    <h2 class="text-sm/5 font-semibold">{t("EARLY.TITLE")}</h2>
                    <p class="mt-1 text-muted-foreground">
                      {t("EARLY.TEXT", {
                        app: env.VITE_APP_NAME,
                        days: offer().days,
                      })}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t("EARLY.CLOSE")}
                    onClick={close}
                  >
                    <span class="icon-[lucide--x] size-4" aria-hidden="true" />
                  </Button>
                </div>
                <div class="flex flex-wrap items-center gap-2">
                  <Button
                    variant="brand"
                    size="cta"
                    disabled={busy()}
                    onClick={() => void start(offer().code)}
                  >
                    {t("PLAN.INVITE_USE")}
                  </Button>
                  {feedback()}
                </div>
                <p role="alert" class="text-destructive empty:hidden">
                  {failed() ? t("PLAN.FAILED") : ""}
                </p>
              </Card>
            )}
          </Match>
        </Switch>
      </Loading>
    </Errored>
  );
}
