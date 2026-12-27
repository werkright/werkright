import { env } from "virtual:solid-env/client";
import { For, createSignal, onSettled } from "solid-js";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  LANDING_FEATURES,
  LANDING_KIND_KEYS,
  LANDING_STEP_PX,
} from "@/lib/config/constants";
import type { Page, Salaries } from "@/openapi";
import { Container } from "@/components/layout/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import { FeatureArt } from "./feature-art";

type Feature = (typeof LANDING_FEATURES)[number];

/** Jobright's pinned feature stage on desktop (text crossfades, panels slide up per scroll step), stacked on phones. */
export function Features(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const href = useHref();
  const landing = useLandingKind();
  const [step, setStep] = createSignal(0);
  let track: HTMLDivElement | undefined;
  const last = LANDING_FEATURES.length - 1;
  const onScroll = () => {
    if (!track) return;
    const passed = -track.getBoundingClientRect().top;
    const next = Math.floor((passed + LANDING_STEP_PX / 2) / LANDING_STEP_PX);
    setStep(Math.min(last, Math.max(0, next)));
  };
  onSettled(() => {
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  });
  const link = (feature: Feature) =>
    feature.path
      ? { href: href(feature.id === "jobs" ? landing.list() : feature.path) }
      : { href: env.VITE_GITHUB_URL, target: "_blank", rel: "noopener" };
  const cta = (feature: Feature) => (
    <a {...link(feature)} class={cn(buttonVariants({ size: "feature" }))}>
      {t(
        feature.id === "jobs"
          ? LANDING_KIND_KEYS[landing.kind()].browse
          : feature.cta,
      )}
    </a>
  );

  return (
    <>
      <div
        ref={(el) => (track = el)}
        class="relative hidden lg:block"
        style={{ height: `${64 + 836 + last * LANDING_STEP_PX}px` }}
      >
        <Container class="sticky top-16 mt-16 flex h-209">
          <div class="relative w-96 shrink-0">
            <For each={LANDING_FEATURES}>
              {(feature, i) => (
                <div
                  class="absolute inset-x-0 top-50.5 flex h-108 flex-col pt-13 transition-opacity duration-550 ease-in-out"
                  style={{ opacity: step() === i() ? 1 : 0 }}
                  inert={step() !== i()}
                >
                  <h3 class="font-display text-5xl/12 font-semibold">
                    {t(feature.title)}
                  </h3>
                  <p class="mt-4 min-h-30 text-base/6">{t(feature.text)}</p>
                  <div class="mt-12">{cta(feature)}</div>
                </div>
              )}
            </For>
          </div>
          <div class="ml-auto h-full w-182 overflow-hidden">
            <div
              class="transition-transform duration-550 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{ transform: `translateY(${-836 * step()}px)` }}
            >
              <For each={LANDING_FEATURES}>
                {(feature) => (
                  <div class="flex h-209 items-center">
                    <div class="h-136.5 w-full overflow-hidden rounded-3xl bg-panel">
                      <FeatureArt
                        id={feature.id}
                        jobs={props.jobs}
                        pay={props.pay}
                        kind={landing.kind()}
                      />
                    </div>
                  </div>
                )}
              </For>
            </div>
          </div>
        </Container>
      </div>

      <Container class="flex flex-col gap-14 pt-6 lg:hidden">
        <For each={LANDING_FEATURES}>
          {(feature) => (
            <section class="flex flex-col items-center text-center">
              <h3 class="font-display text-2xl/6 font-semibold">
                {t(feature.title)}
              </h3>
              <p class="mt-3 text-xs/4">{t(feature.text)}</p>
              <div class="-mx-2 mt-6 aspect-728/546 self-stretch overflow-hidden rounded-xl bg-panel">
                <FeatureArt
                  id={feature.id}
                  jobs={props.jobs}
                  pay={props.pay}
                  kind={landing.kind()}
                />
              </div>
              <div class="mt-6">{cta(feature)}</div>
            </section>
          )}
        </For>
      </Container>
    </>
  );
}
