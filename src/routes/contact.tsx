import { Meta, Title } from "@solidjs/meta";
import type { RouteDefinition } from "@solidjs/router";
import {
  Show,
  createMemo,
  createSignal,
  createUniqueId,
  onSettled,
} from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n";
import { getLegal, sendContact } from "@/lib/api/queries";
import { MAX_CONTACT } from "@/lib/config/constants";

export const route = {
  preload: () => void getLegal(),
} satisfies RouteDefinition;

/** The second quick way to reach the provider besides the mail address, which the imprint has to name. */
export default function Contact() {
  const t = useT();
  const collections = useCollections();
  const legal = createMemo(() => getLegal());
  const [state, setState] = createSignal<"ask" | "busy" | "failed" | "sent">(
    "ask",
  );
  // Before the page is ready the browser would send the form itself, with the message in the address.
  const [ready, setReady] = createSignal(false);
  onSettled(() => void setReady(true));
  const emailId = createUniqueId();
  const messageId = createUniqueId();

  const send = async (form: HTMLFormElement) => {
    if (state() === "busy") return;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "").trim();
    setState("busy");
    try {
      await sendContact({
        email: text("email"),
        message: text("message"),
        trap: text("website"),
      });
      setState("sent");
    } catch {
      setState("failed");
    }
  };

  return (
    <AppPage>
      <Title>{`${t("CONTACT.TITLE")} · ${env.VITE_APP_NAME}`}</Title>
      <Meta name="robots" content="noindex" />
      <Card variant="flat" class="mx-auto block w-full max-w-208.25 p-6">
        <Show
          when={state() !== "sent"}
          fallback={
            <p role="status" class="text-sm/5.25">
              {t("CONTACT.SENT")}
            </p>
          }
        >
          <p class="text-sm/5.25">
            {t("CONTACT.TEXT", { email: legal().email })}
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
              <FieldLabel for={emailId}>{t("CONTACT.EMAIL")}</FieldLabel>
              <Input
                id={emailId}
                type="email"
                name="email"
                autocomplete="email"
                required
                maxlength={200}
                defaultValue={collections.me()?.email ?? ""}
              />
            </Field>
            <Field>
              <FieldLabel for={messageId}>{t("CONTACT.MESSAGE")}</FieldLabel>
              <Textarea
                id={messageId}
                name="message"
                required
                maxlength={MAX_CONTACT}
                class="min-h-40"
              />
            </Field>
            {/* People never see it, programs that fill every field do. */}
            <div class="hidden" aria-hidden="true">
              <input name="website" tabindex="-1" autocomplete="off" />
            </div>
            <Show when={state() === "failed"}>
              <p role="alert" class="text-[13px] text-destructive">
                {t("CONTACT.FAILED", { email: legal().email })}
              </p>
            </Show>
            <Button
              type="submit"
              variant="brand"
              size="cta"
              class="self-start"
              disabled={!ready() || state() === "busy"}
            >
              {t("CONTACT.SEND")}
            </Button>
          </form>
        </Show>
      </Card>
    </AppPage>
  );
}
