import { For } from "solid-js";
import * as v from "valibot";
import { Hr, Link, Text } from "@werkright/solid-email";
import { LOCALES } from "@/i18n";
import { localizedHref } from "@/i18n/routing";
import type { PlanMail, RenderedMail } from "@/openapi";
import { mailContext, renderMail } from "@/server/email";
import { TERMS_SECTIONS } from "@/lib/config/constants";
import { formatDay } from "@/lib/utils/format";
import { env } from "virtual:solid-env/server";
import { MailFrame } from "./mail-frame";

export const PlanStartedInput = v.object({
  kind: v.literal("plan_started"),
  locale: v.picklist(LOCALES),
  paid_until: v.nullish(v.string()),
}) satisfies v.GenericSchema<
  Omit<PlanMail, "locale"> & { locale: string; kind: "plan_started" }
>;

/** The confirmation of a new plan. It carries the whole terms and the right of withdrawal, the buyer has to be able to keep them. */
export async function planStartedMail(
  mail: v.InferOutput<typeof PlanStartedInput>,
): Promise<RenderedMail> {
  const c = mailContext(mail.locale);
  const subject = c.t("PLAN.MAIL_SUBJECT", { app: c.app });
  const values = {
    app: c.app,
    name: env.WR_LEGAL_NAME,
    address: env.WR_LEGAL_ADDRESS.replaceAll("\\n", ", "),
    email: env.WR_CONTACT_EMAIL,
  };
  const html = await renderMail(() => (
    <MailFrame locale={c.locale} app={c.app} preview={subject}>
      <Text class="mt-0">{c.t("PLAN.MAIL_TEXT", { app: c.app })}</Text>
      <Text>
        {c.t("PLAN.MAIL_PRICE", {
          date: mail.paid_until ? formatDay(mail.paid_until, c.locale) : "",
        })}
      </Text>
      <Text>
        <Link
          href={c.url(
            localizedHref(c.locale, "/settings", undefined, { tab: "plan" }),
          )}
          class="text-emerald-700 underline"
        >
          {c.t("PLAN.MANAGE")}
        </Link>
      </Text>
      <Hr class="my-6 border-zinc-200" />
      <Text class="text-base font-bold">{c.t("TERMS.TITLE")}</Text>
      <Text class="text-xs whitespace-pre-line text-zinc-600">
        {c.t("TERMS.INTRO", values)}
      </Text>
      <For each={TERMS_SECTIONS}>
        {(section) => (
          <>
            <Text class="mb-1 text-xs font-bold">
              {c.t(section.title, values)}
            </Text>
            <Text class="mt-0 text-xs whitespace-pre-line text-zinc-600">
              {c.t(section.body, values)}
            </Text>
          </>
        )}
      </For>
    </MailFrame>
  ));
  return { subject, html };
}
