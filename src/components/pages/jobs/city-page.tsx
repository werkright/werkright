import { Link, Meta, Title } from "@solidjs/meta";
import { For, Show, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import JobCard from "@/components/elements/job/job-card";
import { AppPage } from "@/components/layout/app/app-page";
import { CityLinks } from "@/components/pages/salaries/city-links";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { cityPlace, type City } from "@/lib/config/cities";
import { payCountryByCode, type Occupation } from "@/lib/config/occupations";
import { cn } from "@/lib/utils/cn";
import { formatDay, money } from "@/lib/utils/format";
import type { OccupationCity } from "@/openapi";

/** Other cities and occupations a page links to. */
const LINKS = 20;

/** The newest open jobs of one occupation in one city, with what they pay. */
export function CityJobsPage(props: {
  occupation: Occupation;
  city: City;
  data: OccupationCity;
}) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const name = () => props.occupation.name[locale()];
  const words = () => ({
    occupation: name(),
    place: cityPlace(props.city, locale()),
  });
  const title = () => t("OCCUPATION.CITY_TITLE", words());
  const count = (n: number) => n.toLocaleString(locale());
  const amount = (value: number) =>
    money(Math.round(value), props.data.currency, locale());
  const description = () => {
    const figures = {
      ...words(),
      n: count(props.data.open),
      employers: count(props.data.employers),
    };
    return props.data.pay
      ? t("OCCUPATION.CITY_META_PAY", {
          ...figures,
          median: amount(props.data.pay.median),
        })
      : t("OCCUPATION.CITY_META", figures);
  };
  const country = () => payCountryByCode(props.data.country);
  const self = () =>
    href("/jobs/:occupation/:city", {
      occupation: props.occupation.slug[locale()],
      city: props.city.slug[locale()],
    });

  return (
    <AppPage>
      <Title>{`${title()} · ${env.VITE_APP_NAME}`}</Title>
      <Meta property="og:title" content={title()} />
      <Meta name="description" content={description()} />
      <Meta property="og:description" content={description()} />
      <Link rel="canonical" href={`${env.VITE_SITE_URL}${self()}`} />
      <div class="flex flex-col gap-4">
        <Card variant="flat" class="gap-4 p-6">
          <h1 class="text-2xl/8 font-extrabold lg:text-3xl/9">{title()}</h1>
          <p class="text-base/6">
            {t("OCCUPATION.CITY_COUNT", {
              n: count(props.data.open),
              employers: count(props.data.employers),
              day: formatDay(props.data.computed_at, locale()),
            })}
            <Show when={props.city.wide}> {t("OCCUPATION.CITY_WIDE")}</Show>
          </p>
          <Show when={props.data.pay}>
            {(pay) => (
              <p class="text-base/6">
                {t("OCCUPATION.CITY_PAY", {
                  median: amount(pay().median),
                  low: amount(pay().p25),
                  high: amount(pay().p75),
                  n: count(pay().ads),
                })}
              </p>
            )}
          </Show>
          <div class="flex flex-wrap gap-2">
            <a
              class={cn(buttonVariants({ variant: "brand", size: "cta" }))}
              href={href("/jobs", undefined, {
                q: `${name()} ${props.city.name[locale()]}`,
                country: props.data.country,
              })}
            >
              {t("OCCUPATION.CITY_ALL")}
            </a>
            <Show when={props.data.has_salary_page && country()}>
              {(at) => (
                <a
                  class={cn(
                    buttonVariants({ variant: "outline", size: "cta" }),
                  )}
                  href={href("/salaries/:occupation/:country", {
                    occupation: props.occupation.slug[locale()],
                    country: at().slug[locale()],
                  })}
                >
                  {t("OCCUPATION.CITY_SALARY", { place: t(at().place) })}
                </a>
              )}
            </Show>
          </div>
        </Card>

        <h2 class="mt-2 text-lg/6 font-bold">{t("OCCUPATION.CITY_NEWEST")}</h2>
        <For each={props.data.jobs}>{(job) => <JobCard job={job} />}</For>

        <Show when={props.data.cities.length > 0}>
          <Section title={t("OCCUPATION.CITY_OTHERS", words())}>
            <CityLinks pages={props.data.cities.slice(0, LINKS)} by="city" />
          </Section>
        </Show>
        <Show when={props.data.occupations.length > 0}>
          <Section title={t("OCCUPATION.CITY_OCCUPATIONS", words())}>
            <CityLinks
              pages={props.data.occupations.slice(0, LINKS)}
              by="occupation"
            />
          </Section>
        </Show>
      </div>
    </AppPage>
  );
}

function Section(props: ParentProps<{ title: string }>) {
  return (
    <Card variant="flat" class="gap-4 p-6">
      <h2 class="text-lg/6 font-bold">{props.title}</h2>
      {props.children}
    </Card>
  );
}
