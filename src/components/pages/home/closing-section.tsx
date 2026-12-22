import { Container } from "@/components/layout/container";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  COUNTRY_FILTERS,
  SENIORITY_FILTERS,
  SENIORITY_LABELS,
  WORKING_TIME_FILTERS,
  WORKING_TIME_LABELS,
  WORKPLACE_FILTERS,
  WORKPLACE_LABELS,
} from "@/lib/config/constants";
import { cn } from "@/lib/utils/cn";
import type { Page } from "@/openapi";
import { For } from "solid-js";
import { DeskScene } from "./art";
import { env } from "virtual:solid-env/client";

/** Line drawing with the black speech bubble and the mint call to action, then the one line job search. */
export function ClosingSection(props: { jobs: Page }) {
  const t = useT();
  const href = useHref();
  const landing = useLandingKind();
  /** Each field's first option is its name and filters nothing. */
  const choices = () => [
    {
      name: "workplace",
      items: [
        { value: "", label: t("HOME.SEARCH_WORKPLACE") },
        ...WORKPLACE_FILTERS.map((w) => ({
          value: w,
          label: t(WORKPLACE_LABELS[w]),
        })),
      ],
    },
    {
      name: "country",
      items: COUNTRY_FILTERS.map((c) => ({ value: c.code, label: t(c.key) })),
    },
    {
      name: "level",
      items: [
        { value: "", label: t("HOME.SEARCH_LEVEL") },
        ...SENIORITY_FILTERS.map((s) => ({
          value: s,
          label: t(SENIORITY_LABELS[s]),
        })),
      ],
    },
    {
      name: "time",
      items: [
        { value: "", label: t("HOME.SEARCH_TIME") },
        ...WORKING_TIME_FILTERS.map((w) => ({
          value: w,
          label: t(WORKING_TIME_LABELS[w]),
        })),
      ],
    },
  ];
  const titles = () => [...new Set(props.jobs.jobs.map((job) => job.title))];
  return (
    <Container class="pt-14 lg:pt-20">
      <div class="relative hidden h-93 lg:block">
        <DeskScene class="absolute inset-x-0 bottom-0 w-full" />
        <p class="absolute top-0 left-147.25 flex h-27.5 w-101 items-center rounded-4xl bg-foreground px-6 font-display text-4xl/9 text-background">
          <span>
            {t("HOME.BUBBLE")} <b>{env.VITE_APP_NAME}</b>
          </span>
        </p>
        <a
          href={href(landing.list())}
          class={cn(
            buttonVariants({ variant: "brand-framed", size: "closing" }),
            "absolute top-65 left-1/2 -translate-x-1/2",
          )}
        >
          {t("HOME.HERO_CTA")}
        </a>
      </div>

      <section class="pt-6 lg:mt-12">
        <h2 class="text-center font-display text-2xl/8 font-bold uppercase lg:text-[32px]">
          {t("HOME.SEARCH_TITLE")}
        </h2>
        <form
          action={href(landing.list())}
          method="get"
          class="mt-6 hidden gap-2 lg:flex"
        >
          <Input
            name="q"
            variant="fill"
            placeholder={t("SEARCH.PLACEHOLDER")}
            class="flex-1"
          />
          <For each={choices()}>
            {(choice) => (
              <Select name={choice.name} defaultValue="" items={choice.items}>
                <SelectTrigger
                  variant="fill"
                  aria-label={choice.items[0]?.label}
                  class="w-52"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <For each={choice.items}>
                    {(item) => (
                      <SelectItem value={item.value}>{item.label}</SelectItem>
                    )}
                  </For>
                </SelectContent>
              </Select>
            )}
          </For>
          <Button type="submit" size="go">
            {t("HOME.GO")}
          </Button>
        </form>
        <div class="mt-6 flex flex-col items-center gap-2 lg:hidden">
          <For each={titles().slice(0, 10)}>
            {(title) => (
              <a
                href={href(landing.list(), undefined, { q: title })}
                class={cn(buttonVariants({ size: "cta" }), "max-w-full")}
              >
                <span class="truncate">{title}</span>
              </a>
            )}
          </For>
        </div>
      </section>
    </Container>
  );
}
