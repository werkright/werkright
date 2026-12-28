import { For } from "solid-js";
import { env } from "virtual:solid-env/client";
import { AppPage } from "@/components/layout/app/app-page";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useProPrice } from "@/hooks/ui/use-pro-price";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { PLAN_ROWS, PRICING_QUESTIONS } from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";

/** What is free, what Pro costs and what people ask before they pay. */
export default function Pricing() {
  const t = useT();
  const href = useHref();
  const pro = useProPrice();
  const plans = () =>
    [
      {
        name: t("PLAN.FREE"),
        price: t("PRICING.FREE_PRICE"),
        text: t("PRICING.FREE_TEXT"),
        rows: PLAN_ROWS.map((row) => ({ label: row.label, value: row.free })),
        link: { href: href("/jobs"), label: t("PRICING.START") },
        pro: false,
      },
      {
        name: t("PLAN.PRO_NAME", { app: env.VITE_APP_NAME }),
        price: pro.price(),
        text: t("PRICING.MONTH", { tax: pro.tax() }),
        rows: PLAN_ROWS.map((row) => ({ label: row.label, value: row.pro })),
        link: {
          href: href("/settings", undefined, { tab: "plan" }),
          label: t("PRICING.GET_PRO"),
        },
        pro: true,
      },
    ] as const;
  return (
    <AppPage>
      <div class="mx-auto w-full max-w-200">
        <div class="py-6 text-center">
          <h2 class="text-3xl/9 font-extrabold text-balance">
            {t("PRICING.HEADLINE")}
          </h2>
          <p class="mx-auto mt-3 max-w-xl text-base/6 text-muted-foreground">
            {t("PRICING.INTRO")}
          </p>
        </div>
        <div class="grid gap-4 md:grid-cols-2">
          <For each={plans()}>
            {(plan) => (
              <Card
                variant="flat"
                class={cn("p-6", plan.pro && "ring-2 ring-brand")}
              >
                <h3 class="text-lg/6 font-bold">{plan.name}</h3>
                <div>
                  <p class="font-display text-5xl/12 font-bold">{plan.price}</p>
                  <p class="mt-1 text-[13px] text-muted-foreground">
                    {plan.text}
                  </p>
                </div>
                <dl class="flex flex-col gap-2.5 border-t pt-4 text-sm/5">
                  <For each={plan.rows}>
                    {(row) => (
                      <div class="flex justify-between gap-4">
                        <dt class="text-muted-foreground">{t(row.label)}</dt>
                        <dd class="text-right font-semibold">{t(row.value)}</dd>
                      </div>
                    )}
                  </For>
                </dl>
                <a
                  href={plan.link.href}
                  class={cn(
                    buttonVariants({
                      variant: plan.pro ? "brand" : "outline",
                    }),
                    "mt-auto w-full",
                  )}
                >
                  {plan.link.label}
                </a>
              </Card>
            )}
          </For>
        </div>
        <Card variant="flat" class="mt-4 block p-6">
          <h2 class="text-xl/7 font-bold">{t("PRICING.QUESTIONS")}</h2>
          <dl class="mt-2 divide-y">
            <For each={PRICING_QUESTIONS}>
              {(entry) => (
                <div class="py-4">
                  <dt class="text-sm font-semibold">{t(entry.question)}</dt>
                  <dd class="mt-1 text-sm/5.5 text-muted-foreground">
                    {t(entry.answer)}
                  </dd>
                </div>
              )}
            </For>
          </dl>
          <p class="border-t pt-4 text-[13px] text-muted-foreground">
            <a href={href("/terms")} class="underline underline-offset-2">
              {t("TERMS.TITLE")}
            </a>
            {" · "}
            <a href={href("/cancel")} class="underline underline-offset-2">
              {t("DECLARATION.CANCEL_LINK")}
            </a>
            {" · "}
            <a href={href("/withdraw")} class="underline underline-offset-2">
              {t("DECLARATION.WITHDRAW_LINK")}
            </a>
          </p>
        </Card>
      </div>
    </AppPage>
  );
}
