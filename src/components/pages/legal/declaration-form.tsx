import { Meta, Title } from "@solidjs/meta";
import { Show, createSignal, createUniqueId, onSettled } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useLocale, useT } from "@/i18n";
import { sendDeclaration } from "@/lib/api/queries";
import { MAX_REASON } from "@/lib/config/constants";
import { DeclarationKind } from "@/openapi";

const APP = { app: env.VITE_APP_NAME };

/** A cancellation or withdrawal without signing in, as the law asks. It is confirmed by mail. */
export function DeclarationForm(props: { kind: DeclarationKind }) {
  const t = useT();
  const locale = useLocale();
  const collections = useCollections();
  const cancel = () => props.kind === DeclarationKind.cancel;
  const title = () =>
    t(cancel() ? "DECLARATION.CANCEL_TITLE" : "DECLARATION.WITHDRAW_TITLE");
  const [state, setState] = createSignal<"ask" | "busy" | "failed" | "sent">(
    "ask",
  );
  // Before the page is ready the browser would send the form itself, with the text in the address.
  const [ready, setReady] = createSignal(false);
  onSettled(() => void setReady(true));
  const id = createUniqueId();

  const send = async (form: HTMLFormElement) => {
    if (state() === "busy") return;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setState("busy");
    try {
      await sendDeclaration({
        kind: props.kind,
        locale: locale(),
        name: text("name"),
        email: text("email"),
        contract: text("contract"),
        reason: text("reason") || null,
        ends: text("ends") || null,
        trap: text("website"),
      });
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <AppPage>
      <Title>{`${title()} · ${env.VITE_APP_NAME}`}</Title>
      <Meta name="robots" content="noindex" />
      <Card variant="flat" class="mx-auto block w-full max-w-208.25 p-6">
        <Show
          when={state() !== "sent"}
          fallback={
            <p role="status" class="text-sm/5.25">
              {t("DECLARATION.SENT")}
            </p>
          }
        >
          <p class="text-sm/5.25">
            {t(
              cancel()
                ? "DECLARATION.CANCEL_TEXT"
                : "DECLARATION.WITHDRAW_TEXT",
              APP,
            )}
          </p>
          <form
            method="post"
            class="mt-6 flex max-w-140 flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault();
              void send(event.currentTarget);
            }}
          >
            <Field>
              <FieldLabel for={`${id}-name`}>
                {t("DECLARATION.NAME")}
              </FieldLabel>
              <Input
                id={`${id}-name`}
                name="name"
                autocomplete="name"
                required
                maxlength={200}
              />
            </Field>
            <Field>
              <FieldLabel for={`${id}-email`}>
                {t("DECLARATION.EMAIL_HINT")}
              </FieldLabel>
              <Input
                id={`${id}-email`}
                type="email"
                name="email"
                autocomplete="email"
                required
                maxlength={200}
                defaultValue={collections.me()?.email ?? ""}
              />
            </Field>
            <Field>
              <FieldLabel for={`${id}-contract`}>
                {t("DECLARATION.CONTRACT")}
              </FieldLabel>
              <Input
                id={`${id}-contract`}
                name="contract"
                required
                maxlength={200}
                defaultValue={t("PLAN.PRO_NAME", APP)}
              />
            </Field>
            <Show when={cancel()}>
              <Field>
                <FieldLabel for={`${id}-ends`}>
                  {t("DECLARATION.ENDS_HINT")}
                </FieldLabel>
                <Input id={`${id}-ends`} name="ends" maxlength={200} />
              </Field>
              <Field>
                <FieldLabel for={`${id}-reason`}>
                  {t("DECLARATION.REASON_HINT")}
                </FieldLabel>
                <Textarea
                  id={`${id}-reason`}
                  name="reason"
                  maxlength={MAX_REASON}
                />
              </Field>
            </Show>
            {/* People never see it, programs that fill every field do. */}
            <div class="hidden" aria-hidden="true">
              <input name="website" tabindex="-1" autocomplete="off" />
            </div>
            <Show when={state() === "failed"}>
              <p role="alert" class="text-[13px] text-destructive">
                {t("DECLARATION.FAILED")}
              </p>
            </Show>
            <Button
              type="submit"
              variant="brand"
              size="cta"
              class="self-start"
              disabled={!ready() || state() === "busy"}
            >
              {t(
                cancel()
                  ? "DECLARATION.CANCEL_SEND"
                  : "DECLARATION.WITHDRAW_SEND",
              )}
            </Button>
          </form>
        </Show>
      </Card>
    </AppPage>
  );
}
