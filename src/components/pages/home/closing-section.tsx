import { env } from "virtual:solid-env/client";
import { For } from "solid-js";
import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { COUNTRY_FILTERS } from "@/lib/config/constants";
import type { Page } from "@/openapi/model";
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
import { cn } from "@/lib/utils/cn";

/** Line frame with the black speech bubble and the mint call to action, then the one line job search. */
export function ClosingSection(props: { jobs: Page }) {
  const t = useT();
  const href = useHref();
  const landing = useLandingKind();
  const countries = () =>
    COUNTRY_FILTERS.map((c) => ({ value: c.code, label: t(c.key) }));
  const titles = () => [...new Set(props.jobs.jobs.map((job) => job.title))];
  return (
    <Container class="pt-14 lg:pt-20">
      <div class="relative hidden h-93 lg:block">
        <div
          class="absolute inset-x-5 top-[85px] bottom-0 rounded-t-3xl border border-b-0 border-foreground"
          aria-hidden="true"
        />
        <div
          class="absolute inset-x-0 bottom-0 border-t border-foreground"
          aria-hidden="true"
        />
        <p class="absolute top-0 left-[589px] flex h-[110px] w-[404px] items-center rounded-[32px] bg-foreground px-6 font-display text-4xl leading-9 text-background">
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
        <h2 class="text-center font-display text-2xl leading-8 font-bold uppercase lg:text-[32px]">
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
          <Select name="country" defaultValue="" items={countries()}>
            <SelectTrigger
              variant="fill"
              aria-label={t("FILTER.ALL")}
              class="w-54"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <For each={countries()}>
                {(country) => (
                  <SelectItem value={country.value}>{country.label}</SelectItem>
                )}
              </For>
            </SelectContent>
          </Select>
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
