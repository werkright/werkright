import { Meta, Title } from "@solidjs/meta";
import { For, createMemo } from "solid-js";
import { env } from "virtual:solid-env/client";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { getFeatureJobs, getSalaries } from "@/lib/api/queries";
import {
  FEATURE_LIST,
  FEATURE_PAGES,
  FEATURE_ROWS,
  FEATURE_STEPS,
  type FeatureId,
} from "@/lib/config/features";
import { HELP_PAGES } from "@/lib/config/help";
import { cn } from "@/lib/utils/cn";
import { FaqSection } from "../home/faq-section";
import { FeaturePicture } from "./feature-picture";

const APP = { app: env.VITE_APP_NAME };

/** A page about one tool, in the landing page's look: hero, two points, what it does and does not, steps and questions. */
export function FeaturePage(props: { id: FeatureId }) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const page = () => FEATURE_PAGES[props.id];
  const jobs = createMemo(() => getFeatureJobs(page().kind, locale()));
  const pay = createMemo(() => getSalaries(page().kind, "", "", ""));
  const title = () =>
    `${t(`FEATURES.${props.id}.NAME`)} · ${env.VITE_APP_NAME}`;
  const help = () => HELP_PAGES.find((entry) => entry.id === page().help);
  const live = () => ({ jobs: jobs(), pay: pay(), kind: page().kind });
  const cta = () => (
    <a
      href={href(page().tool)}
      class={cn(buttonVariants({ size: "feature" }), "w-auto px-8 lg:w-auto")}
    >
      {t(`FEATURES.${props.id}.CTA`)}
    </a>
  );
  return (
    <>
      <Title>{title()}</Title>
      <Meta property="og:title" content={title()} />
      <section class="rounded-br-[48px] bg-hero py-11 lg:rounded-br-[120px] lg:pt-16 lg:pb-24">
        <Container class="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div class="text-center lg:text-left">
            <h1 class="font-display text-4xl/9 font-semibold text-balance hyphens-auto lg:text-6xl/15">
              {t(`FEATURES.${props.id}.TITLE`)}
            </h1>
            <p class="mx-auto mt-4 max-w-lg text-base/6 lg:mx-0 lg:mt-6 lg:text-lg/7">
              {t(`FEATURES.${props.id}.LEAD`, APP)}
            </p>
            <div class="mt-6 lg:mt-10">{cta()}</div>
          </div>
          <FeaturePicture picture={page().hero} {...live()} />
        </Container>
      </section>

      <Container class="flex flex-col gap-14 pt-14 lg:gap-24 lg:pt-24">
        <section class="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-16">
          <Point
            title={t(`FEATURES.${props.id}.A_TITLE`)}
            text={t(`FEATURES.${props.id}.A_TEXT`, APP)}
          />
          <FeaturePicture picture={page().first} {...live()} />
        </section>
        <section class="grid grid-cols-1 items-center gap-6 lg:grid-cols-2 lg:gap-16">
          <Point
            class="lg:order-1"
            title={t(`FEATURES.${props.id}.B_TITLE`)}
            text={t(`FEATURES.${props.id}.B_TEXT`, APP)}
          />
          <FeaturePicture picture={page().second} {...live()} />
        </section>

        <section>
          <Heading>{t(`FEATURES.${props.id}.COMPARE`)}</Heading>
          <table class="mt-6 block w-full text-left text-sm/5.5 lg:mt-12 lg:table lg:table-fixed lg:text-base/6">
            <thead class="max-lg:sr-only">
              <tr>
                <td class="w-1/5" />
                <th scope="col" class="p-5 text-lg/6 font-semibold">
                  {t(`FEATURES.${props.id}.LEFT`)}
                </th>
                <th scope="col" class="p-5 text-lg/6 font-semibold">
                  {t(`FEATURES.${props.id}.RIGHT`)}
                </th>
              </tr>
            </thead>
            <tbody class="max-lg:flex max-lg:flex-col max-lg:gap-3">
              <For each={FEATURE_ROWS}>
                {(row) => (
                  <tr class="max-lg:block max-lg:rounded-2xl max-lg:bg-foreground/4 max-lg:p-4 lg:border-t">
                    <th
                      scope="row"
                      class="font-semibold max-lg:block max-lg:text-base/6 lg:py-5 lg:pr-5 lg:align-top"
                    >
                      {t(`FEATURES.${props.id}.ROW_${row}`, APP)}
                    </th>
                    <td class="max-lg:mt-2 max-lg:block lg:bg-panel lg:p-5 lg:align-top">
                      <span class="block text-xs text-muted-foreground lg:hidden">
                        {t(`FEATURES.${props.id}.LEFT`)}
                      </span>
                      {t(`FEATURES.${props.id}.LEFT_${row}`)}
                    </td>
                    <td class="max-lg:mt-2 max-lg:block lg:p-5 lg:align-top">
                      <span class="block text-xs text-muted-foreground lg:hidden">
                        {t(`FEATURES.${props.id}.RIGHT`)}
                      </span>
                      {t(`FEATURES.${props.id}.RIGHT_${row}`)}
                    </td>
                  </tr>
                )}
              </For>
            </tbody>
          </table>
        </section>

        <section>
          <Heading>{t("FEATURES.STEPS")}</Heading>
          <ol class="mt-6 grid gap-3 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4 lg:gap-4">
            <For each={FEATURE_STEPS}>
              {(step) => (
                <li class="rounded-3xl bg-panel p-5 lg:p-6">
                  <span
                    class="font-display text-4xl/9 font-bold text-leaf"
                    aria-hidden="true"
                  >
                    {step}
                  </span>
                  <h3 class="mt-3 text-base/6 font-semibold lg:text-lg/6">
                    {t(`FEATURES.${props.id}.STEP_${step}`)}
                  </h3>
                  <p class="mt-1.5 text-sm/5.5">
                    {t(`FEATURES.${props.id}.STEP_${step}_TEXT`)}
                  </p>
                </li>
              )}
            </For>
          </ol>
          <div class="mt-8 flex flex-col items-center gap-4">
            {cta()}
            <a
              href={href("/docs/:id", { id: help()?.slug[locale()] ?? "" })}
              class="text-sm underline underline-offset-2"
            >
              {t("FEATURES.HELP")}
            </a>
          </div>
        </section>
      </Container>

      <FaqSection
        title="FEATURES.QUESTIONS"
        items={FEATURE_ROWS.map((n) => ({
          q: `FEATURES.${props.id}.Q_${n}` as const,
          a: `FEATURES.${props.id}.A_${n}` as const,
        }))}
      />

      <Container class="py-14 lg:pt-24">
        <h2 class="text-center text-xl/7 font-semibold">
          {t("FEATURES.MORE", APP)}
        </h2>
        <ul class="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <For each={FEATURE_LIST.filter((other) => other.id !== props.id)}>
            {(other) => (
              <li>
                <a
                  href={href(other.path)}
                  class="flex h-full items-center gap-3 rounded-2xl border p-4 text-sm/5 font-semibold hover:bg-foreground/4"
                >
                  <span
                    class={[other.icon, "size-5 shrink-0"]}
                    aria-hidden="true"
                  />
                  {t(`FEATURES.${other.id}.NAME`)}
                </a>
              </li>
            )}
          </For>
        </ul>
      </Container>
    </>
  );
}

const Heading = (props: { children: string }) => (
  <h2 class="text-center font-display text-[32px]/8 font-bold text-balance uppercase lg:text-5xl/12">
    {props.children}
  </h2>
);

const Point = (props: { title: string; text: string; class?: string }) => (
  <div class={["max-lg:text-center", props.class]}>
    <h2 class="font-display text-2xl/7 font-semibold text-balance lg:text-[40px]/11">
      {props.title}
    </h2>
    <p class="mt-3 text-sm/6 lg:mt-5 lg:text-base/6.5">{props.text}</p>
  </div>
);
