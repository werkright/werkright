import { Link, Meta, Title } from "@solidjs/meta";
import { Show, type ParentProps } from "solid-js";
import { env } from "virtual:solid-env/client";
import { SideCard } from "@/components/elements/feedback/side-card";
import SalaryRange from "@/components/elements/salary/salary-range";
import { AppPage } from "@/components/layout/app/app-page";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useLocale, useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { REGION_LABELS, SENIORITY_LABELS } from "@/lib/config/constants";
import { helpPageById } from "@/lib/config/help";
import {
  occupationById,
  payCountryByCode,
  type Occupation,
  type PayCountry,
} from "@/lib/config/occupations";
import { cn } from "@/lib/utils/cn";
import { formatDay, money } from "@/lib/utils/format";
import { JobKind, type Figure, type OccupationPay } from "@/openapi";
import { ogUrl } from "@/og/links";
import { CityLinks } from "./city-links";
import { PayTable } from "./pay-table";

/** Salaries a year, Austria pays holiday and Christmas pay as a 13th and 14th. */
const MONTHS: Record<string, number> = { AT: 14 };

const label = <T extends string>(labels: Record<string, T>, key: string) =>
  labels[key];

/** What open ads pay in one occupation and country, by level, region and country, with the numbers behind each figure. */
export function OccupationPage(props: {
  occupation: Occupation;
  country: PayCountry;
  data: OccupationPay;
}) {
  const t = useT();
  const locale = useLocale();
  const href = useHref();
  const name = () => props.occupation.name[locale()];
  const amount = (value: number, currency = props.data.currency) =>
    money(Math.round(value), currency, locale());
  const range = () => props.data.pay.range;
  const count = (n: number) => n.toLocaleString(locale());
  const words = () => ({ occupation: name(), place: t(props.country.place) });
  const title = () => t("OCCUPATION.TITLE", words());
  const months = () => MONTHS[props.data.country] ?? 12;
  const figures = (pay: Figure) => ({
    median: amount(pay.range.median),
    low: amount(pay.range.p25),
    high: amount(pay.range.p75),
    n: count(pay.ads),
  });
  const page = (occupation: Occupation, at: PayCountry) =>
    href("/salaries/:occupation/:country", {
      occupation: occupation.slug[locale()],
      country: at.slug[locale()],
    });
  const description = () =>
    t("OCCUPATION.META", { ...words(), ...figures(props.data.pay) });
  const method = () => helpPageById("stated-pay").slug[locale()];

  return (
    <AppPage
      aside={
        <>
          <SideCard icon="icon-[lucide--info]" title={t("SALARIES.ABOUT")}>
            <p class="py-1">{t(props.country.note)}</p>
            <p class="py-1">{t("SALARIES.NOTE")}</p>
            <p class="py-1">{t("OCCUPATION.FEW")}</p>
          </SideCard>
        </>
      }
    >
      <Title>{`${title()} · ${env.VITE_APP_NAME}`}</Title>
      <Meta property="og:title" content={title()} />
      <Meta
        property="og:image"
        content={ogUrl(
          "occupation",
          {
            id: props.occupation.id,
            country: props.data.country,
            locale: locale(),
          },
          env.VITE_SITE_URL,
        )}
      />
      <Meta name="description" content={description()} />
      <Meta property="og:description" content={description()} />
      <Link
        rel="canonical"
        href={`${env.VITE_SITE_URL}${page(props.occupation, props.country)}`}
      />
      <div class="flex flex-col gap-4">
        <Card variant="flat" class="gap-6 p-6">
          <div>
            <h1 class="text-2xl/8 font-extrabold lg:text-3xl/9">{title()}</h1>
            <p class="mt-3 text-base/6">
              {t("OCCUPATION.ANSWER", {
                ...words(),
                ...figures(props.data.pay),
              })}{" "}
              {t("OCCUPATION.MONTH", {
                month: amount(range().median / months()),
                n: months(),
              })}
            </p>
          </div>
          <SalaryRange
            kind={JobKind.job}
            range={range()}
            count={props.data.pay.ads}
            format={amount}
          />
          <p class="text-sm text-muted-foreground">
            {t("OCCUPATION.EVIDENCE", {
              ads: count(props.data.pay.ads),
              employers: count(props.data.pay.employers),
              day: formatDay(props.data.computed_at, locale()),
            })}{" "}
            <a
              class="underline underline-offset-2"
              href={href("/docs/:id", { id: method() })}
            >
              {t("OCCUPATION.METHOD")}
            </a>
          </p>
          <p class="text-sm text-muted-foreground xl:hidden">
            {t(props.country.note)} {t("OCCUPATION.FEW")}
          </p>
          <a
            class={cn(
              buttonVariants({ variant: "brand", size: "cta" }),
              "self-start",
            )}
            href={href("/jobs", undefined, {
              q: name(),
              country: props.data.country,
            })}
          >
            {t("OCCUPATION.JOBS")}
          </a>
        </Card>

        <Show when={props.data.freelance}>
          {(rate) => (
            <Section title={t("OCCUPATION.FREELANCE")}>
              <p class="text-sm/5.5">
                {t("OCCUPATION.FREELANCE_TEXT", figures(rate()))}
              </p>
            </Section>
          )}
        </Show>

        <Show when={props.data.levels.length > 1}>
          <Section title={t("OCCUPATION.LEVELS")}>
            <PayTable
              head={t("OCCUPATION.LEVEL")}
              rows={props.data.levels.map((part) => ({
                name: t(
                  label(SENIORITY_LABELS, part.key) ?? "OCCUPATION.LEVEL",
                ),
                ...part,
              }))}
            />
          </Section>
        </Show>

        <Show when={props.data.regions.length > 1}>
          <Section title={t("OCCUPATION.REGIONS")}>
            <PayTable
              head={t("OCCUPATION.REGION")}
              rows={props.data.regions.map((part) => ({
                name: t(label(REGION_LABELS, part.key) ?? "OCCUPATION.REGION"),
                ...part,
              }))}
            />
          </Section>
        </Show>

        <Show when={props.data.cities.length > 0}>
          <Section title={t("OCCUPATION.CITIES", { occupation: name() })}>
            <CityLinks pages={props.data.cities} by="city" />
          </Section>
        </Show>

        <Show when={props.data.countries.length > 0}>
          <Section title={t("OCCUPATION.COUNTRIES")}>
            <PayTable
              head={t("OCCUPATION.COUNTRY")}
              rows={props.data.countries.flatMap((part) => {
                const other = payCountryByCode(part.key);
                return other
                  ? [
                      {
                        name: t(other.key),
                        href: page(props.occupation, other),
                        ...part,
                      },
                    ]
                  : [];
              })}
            />
          </Section>
        </Show>

        <Show when={props.data.related.length > 0}>
          <Section title={t("OCCUPATION.RELATED", words())}>
            <PayTable
              head={t("OCCUPATION.NAME")}
              rows={props.data.related.flatMap((row) => {
                const other = occupationById(row.id);
                return other
                  ? [
                      {
                        name: other.name[locale()],
                        href: page(other, props.country),
                        currency: props.data.currency,
                        pay: row.pay,
                      },
                    ]
                  : [];
              })}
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
