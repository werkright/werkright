import { revalidate } from "@solidjs/router";
import { For, Show, createMemo, createSignal } from "solid-js";
import { env } from "virtual:solid-env/client";
import { CopyButton } from "@/components/elements/code/copy-button";
import { ConfirmAction } from "@/components/elements/feedback/confirm-action";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { LOCALES, useT } from "@/i18n";
import { localizedHref } from "@/i18n/routing";
import { closeCode, createCode, getAdminCodes } from "@/lib/api/queries";
import { INVITE_DAYS, INVITE_SEATS } from "@/lib/config/constants";

/** Links that give Pro for free, for testers. */
export function InviteCodes() {
  const t = useT();
  const codes = createMemo(() => getAdminCodes());
  const [seats, setSeats] = createSignal(INVITE_SEATS.start);
  const [days, setDays] = createSignal(INVITE_DAYS.start);
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);
  const run = async (work: () => Promise<void>) => {
    if (busy()) return;
    setBusy(true);
    setFailed(false);
    try {
      await work();
      await revalidate(getAdminCodes.key);
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };
  const create = (forDays: number, accounts: number) =>
    void run(() => createCode(forDays, accounts));
  const close = (code: string) => void run(() => closeCode(code));
  return (
    <>
      <form
        class="flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          create(days(), seats());
        }}
      >
        <div class="grid w-24 gap-1.5">
          <Label for="invite-seats">{t("ADMIN.INVITE_SEATS")}</Label>
          <Input
            id="invite-seats"
            variant="chip"
            type="number"
            required
            min={1}
            max={INVITE_SEATS.max}
            value={seats()}
            onInput={(event) => setSeats(event.currentTarget.valueAsNumber)}
          />
        </div>
        <div class="grid w-24 gap-1.5">
          <Label for="invite-days">{t("ADMIN.INVITE_DAYS")}</Label>
          <Input
            id="invite-days"
            variant="chip"
            type="number"
            required
            min={1}
            max={INVITE_DAYS.max}
            value={days()}
            onInput={(event) => setDays(event.currentTarget.valueAsNumber)}
          />
        </div>
        <Button type="submit" variant="chip" size="chip" disabled={busy()}>
          {t("ADMIN.INVITE_CREATE")}
        </Button>
      </form>
      <Show when={failed()}>
        <p role="alert" class="text-[13px]/5 text-destructive">
          {t("PLAN.FAILED")}
        </p>
      </Show>
      <ul class="text-sm">
        <For
          each={codes() ?? []}
          keyed={(code) => code.code}
          fallback={
            <li class="text-muted-foreground">{t("ADMIN.INVITE_NONE")}</li>
          }
        >
          {(code) => (
            <li class="flex flex-wrap items-center gap-x-5 gap-y-1 border-t border-border py-2.5 tabular-nums first:border-t-0">
              <span class="min-w-0 flex-1 basis-60">
                {t("ADMIN.INVITE_USED", {
                  used: code().used,
                  seats: code().seats,
                  days: code().days,
                })}
              </span>
              <For each={LOCALES}>
                {(locale) => (
                  <span class="flex items-center gap-1 text-[13px] text-muted-foreground">
                    {t("ADMIN.INVITE_LINK", { lang: locale.toUpperCase() })}
                    <CopyButton
                      text={`${env.VITE_SITE_URL}${localizedHref(locale, "/settings", undefined, { tab: "plan", code: code().code })}`}
                    />
                  </span>
                )}
              </For>
              <ConfirmAction
                variant="chip"
                size="chip"
                title={t("ADMIN.INVITE_CLOSE_TITLE")}
                text={t("ADMIN.INVITE_CLOSE_TEXT")}
                confirm={t("ADMIN.INVITE_CLOSE")}
                onConfirm={() => close(code().code)}
              >
                {t("ADMIN.INVITE_CLOSE")}
              </ConfirmAction>
            </li>
          )}
        </For>
      </ul>
    </>
  );
}
