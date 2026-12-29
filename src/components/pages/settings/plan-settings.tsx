import {
  Errored,
  For,
  Loading,
  Match,
  Show,
  Switch,
  createMemo,
  createSignal,
} from "solid-js";
import { env } from "virtual:solid-env/client";
import { PlanUsage } from "@/components/elements/collections/plan-usage";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button, buttonVariants } from "@/components/ui/button";
import { useProPrice } from "@/hooks/ui/use-pro-price";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  endPlan,
  getPlan,
  redeemPlanCode,
  startCheckout,
} from "@/lib/api/queries";
import { PLAN_ROWS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import { formatDay } from "@/lib/utils/format";
import type { Plan } from "@/openapi";
import { SettingsRow } from "./settings-row";

const APP = { app: env.VITE_APP_NAME };

/** What the free and the paid plan hold, and the way in and out of the paid one. */
export function PlanSettings(props: { code: string }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const signinHref = useSigninHref();
  const collections = useCollections();
  const pro = useProPrice();
  const loaded = createMemo(() =>
    collections.me() ? getPlan(true) : undefined,
  );
  const [changed, setChanged] = createSignal<Plan>();
  const plan = () => changed() ?? loaded();
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const run = async (work: () => Promise<void>) => {
    if (busy()) return;
    setBusy(true);
    setFailed(false);
    try {
      await work();
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  const buy = () =>
    run(async () => {
      window.location.assign(await startCheckout(locale()));
    });
  const [refused, setRefused] = createSignal(false);
  const redeem = (code: string) =>
    run(async () => {
      try {
        setChanged(await redeemPlanCode(code));
      } catch {
        setRefused(true);
      }
    });
  const change = (ends: boolean) =>
    run(async () => {
      setChanged(await endPlan(ends));
    });
  const day = (value: string | null | undefined) =>
    value ? formatDay(value, locale()) : "";
  const error = () => (failed() ? t("PLAN.FAILED") : undefined);
  return (
    <>
      <div class="mb-4 grid grid-cols-[1fr_auto_auto] gap-x-6 gap-y-2 text-[13px]/5">
        <span />
        <span class="font-semibold">{t("PLAN.FREE")}</span>
        <span class="font-semibold">{t("PLAN.PRO")}</span>
        <For each={PLAN_ROWS}>
          {(row) => (
            <>
              <span>{t(row.label)}</span>
              <span class="text-muted-foreground">{t(row.free)}</span>
              <span>{t(row.pro)}</span>
            </>
          )}
        </For>
      </div>
      <Errored fallback={<p class="text-[13px]/5">{t("PLAN.FAILED")}</p>}>
        <Loading fallback={null}>
          <Show when={plan()?.usage}>
            {(usage) => (
              <div class="mb-4 border-t pt-4">
                <h3 class="text-[13px]/5 font-semibold">{t("PLAN.USAGE")}</h3>
                <p class="mb-3 text-[13px]/5 text-muted-foreground">
                  {t("PLAN.USAGE_TEXT")}
                </p>
                <PlanUsage usage={usage()} />
              </div>
            )}
          </Show>
          <Switch>
            <Match when={!collections.me()}>
              <SettingsRow
                title={t("PLAN.PRO_NAME", APP)}
                text={t(props.code ? "PLAN.INVITE_SIGN_IN" : "PLAN.SIGN_IN")}
              >
                <a
                  href={signinHref()}
                  class={cn(buttonVariants({ size: "cta" }))}
                >
                  {t("TOP.SIGN_IN")}
                </a>
              </SettingsRow>
            </Match>
            <Match when={plan()?.gift_until && !plan()?.paid_until}>
              <SettingsRow
                title={t("PLAN.PRO_NAME", APP)}
                text={t("PLAN.GIFT", { date: day(plan()?.gift_until) })}
              />
            </Match>
            <Match when={props.code && !plan()?.pro}>
              <SettingsRow
                title={t("PLAN.INVITE", APP)}
                text={t("PLAN.INVITE_TEXT")}
                error={refused() ? t("PLAN.INVITE_REFUSED") : undefined}
              >
                <Button
                  variant="brand"
                  size="cta"
                  disabled={busy()}
                  onClick={() => void redeem(props.code)}
                >
                  {t("PLAN.INVITE_USE")}
                </Button>
              </SettingsRow>
            </Match>
            <Match when={plan()?.pro}>
              <SettingsRow
                title={t("PLAN.PRO_NAME", APP)}
                text={
                  plan()?.ends_at
                    ? t("PLAN.ENDS", { date: day(plan()?.ends_at) })
                    : plan()?.status === "past_due"
                      ? t("PLAN.PAST_DUE")
                      : t("PLAN.RENEWS", { date: day(plan()?.paid_until) })
                }
                error={error()}
              >
                <Show
                  when={!plan()?.ends_at}
                  fallback={
                    <Button
                      variant="chip"
                      size="chip"
                      disabled={busy()}
                      onClick={() => void change(false)}
                    >
                      {t("PLAN.RESUME")}
                    </Button>
                  }
                >
                  <ConfirmAction
                    variant="chip"
                    size="chip"
                    title={t("PLAN.CANCEL_TITLE", APP)}
                    text={t("PLAN.CANCEL_TEXT", {
                      date: day(plan()?.paid_until),
                    })}
                    confirm={t("PLAN.CANCEL")}
                    onConfirm={() => void change(true)}
                  >
                    {t("PLAN.CANCEL")}
                  </ConfirmAction>
                </Show>
              </SettingsRow>
            </Match>
            <Match when={plan()?.available}>
              <SettingsRow
                title={t("PLAN.PRICE", { ...APP, price: pro.price() })}
                text={t("PLAN.PRICE_TEXT", { tax: pro.tax() })}
                error={error()}
              >
                <Button
                  variant="brand"
                  size="cta"
                  disabled={busy()}
                  onClick={() => void buy()}
                >
                  {t("PLAN.BUY")}
                </Button>
              </SettingsRow>
              <p class="text-[13px]/5 text-muted-foreground">
                {t("PLAN.TERMS")}{" "}
                <a href={href("/terms")} class="underline underline-offset-2">
                  {t("TERMS.TITLE")}
                </a>
              </p>
            </Match>
            <Match when={plan()}>
              <SettingsRow
                title={t("PLAN.NOT_YET", APP)}
                text={t("PLAN.NOT_YET_TEXT")}
              />
            </Match>
          </Switch>
        </Loading>
      </Errored>
    </>
  );
}
