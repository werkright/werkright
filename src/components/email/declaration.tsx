import { For } from "solid-js";
import * as v from "valibot";
import { Text } from "@werkright/solid-email";
import { LOCALES, type MessageKey } from "@/i18n";
import type { DeclarationMail, RenderedMail } from "@/openapi";
import { mailContext, renderMail } from "@/server/email";
import { formatMoment } from "@/lib/utils/format";
import { MailFrame } from "./mail-frame";

export const DeclarationMailInput = v.object({
  kind: v.literal("declaration"),
  locale: v.picklist(LOCALES),
  declared: v.picklist(["cancel", "withdraw"]),
  name: v.string(),
  email: v.string(),
  contract: v.string(),
  reason: v.nullish(v.string()),
  ends: v.nullish(v.string()),
  received_at: v.string(),
}) satisfies v.GenericSchema<
  Omit<DeclarationMail, "locale"> & { locale: string; kind: "declaration" }
>;

/** The receipt of a cancellation or withdrawal, with what was declared and when it arrived. */
export async function declarationMail(
  mail: v.InferOutput<typeof DeclarationMailInput>,
): Promise<RenderedMail> {
  const c = mailContext(mail.locale);
  const cancel = mail.declared === "cancel";
  const subject = c.t(
    cancel ? "DECLARATION.MAIL_CANCEL" : "DECLARATION.MAIL_WITHDRAW",
    { app: c.app },
  );
  const facts: [MessageKey, string][] = [
    ["DECLARATION.RECEIVED", formatMoment(mail.received_at, c.locale)],
    ["DECLARATION.NAME", mail.name],
    ["DECLARATION.EMAIL", mail.email],
    ["DECLARATION.CONTRACT", mail.contract],
  ];
  if (cancel)
    facts.push(["DECLARATION.ENDS", mail.ends || c.t("DECLARATION.ENDS_NEXT")]);
  if (mail.reason) facts.push(["DECLARATION.REASON", mail.reason]);
  const html = await renderMail(() => (
    <MailFrame locale={c.locale} app={c.app} preview={subject}>
      <Text class="mt-0">
        {c.t(
          cancel
            ? "DECLARATION.MAIL_CANCEL_TEXT"
            : "DECLARATION.MAIL_WITHDRAW_TEXT",
          { app: c.app },
        )}
      </Text>
      <For each={facts}>
        {(fact) => (
          <Text class="my-2">
            <span class="font-semibold">{c.t(fact[0])}</span>
            <br />
            <span class="whitespace-pre-line">{fact[1]}</span>
          </Text>
        )}
      </For>
      <Text class="mb-0">{c.t("DECLARATION.MAIL_QUESTION")}</Text>
    </MailFrame>
  ));
  return { subject, html };
}
