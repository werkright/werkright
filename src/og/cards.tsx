/** @jsxImportSource ogwrap */
import { Brand, Col, Frame, Row, Text, Title, card, createOg } from "ogwrap";
import { env } from "virtual:solid-env/client";
import interLatin from "@fontsource-variable/inter/files/inter-latin-wght-normal.woff2?inline";
import interLatinExt from "@fontsource-variable/inter/files/inter-latin-ext-wght-normal.woff2?inline";
import titilliumLatin from "@fontsource/titillium-web/files/titillium-web-latin-700-normal.woff2?inline";
import titilliumLatinExt from "@fontsource/titillium-web/files/titillium-web-latin-ext-700-normal.woff2?inline";
import type { Locale } from "@/i18n";
import {
  CONTRACT_LABELS,
  PERIOD_LABELS,
  SALARY_KIND_KEYS,
  WORKPLACE_LABELS,
} from "@/lib/config/constants";
import {
  OCCUPATION_PAGES,
  occupationById,
  payCountryByCode,
} from "@/lib/config/occupations";
import { money, payRange } from "@/lib/utils/format";
import { titles } from "@/lib/utils/translation";
import {
  ContractKind,
  JobKind,
  getJob,
  getOccupation,
  getSalaries,
  type Job,
  type Percentiles,
} from "@/openapi";
import { mailContext } from "@/server/email";
import { NOT_FOUND, logoData } from "@/server/fetch";
import icon from "../../public/icon.svg?raw";
import { OG_LINKS } from "./links";

const bytes = (dataUrl: string) =>
  Buffer.from(dataUrl.slice(dataUrl.indexOf(",") + 1), "base64");
const INK = "#0a0a0a";

const localeOf = (value: string | undefined): Locale =>
  value === "de" ? "de" : "en";

/** What the API does not know has no card, any other failure is one. */
const orNull = (error: unknown) => {
  if (error instanceof Error && error.message === NOT_FOUND) return null;
  throw error;
};

/** The figure to show, what the ad states before our estimate, and what it is called. */
function payOf(job: Job, locale: Locale) {
  const { t } = mailContext(locale);
  const freelance = job.contract === ContractKind.freelance;
  const stated = payRange(job.pay ?? job.pay_elsewhere?.pay, locale, {
    to: t("PAY.TO"),
    from: (amount) => t("PAY.FROM", { amount }),
    upTo: (amount) => t("PAY.UP_TO", { amount }),
    per: (period) => t("PAY.PER", { period: t(PERIOD_LABELS[period]) }),
  });
  if (stated)
    return {
      label: t(freelance ? "SALARY.RATE" : "SALARY.TITLE"),
      figure: stated,
    };
  const estimate = job.pay_estimate;
  if (!estimate) return null;
  const day = estimate.period === "day";
  const amount = (value: number) => money(value, estimate.currency, locale);
  return {
    label: t(day ? "SALARY.ESTIMATED_DAY" : "SALARY.ESTIMATED"),
    figure: `${amount(estimate.low)} ${t("PAY.TO")} ${amount(estimate.high)} ${t("PAY.PER", { period: t(PERIOD_LABELS[day ? "day" : "year"]) })}`,
  };
}

function JobCard(props: {
  job: Job;
  logo: string | null;
  locale: Locale;
  accent: string;
}) {
  const { t } = mailContext(props.locale);
  const pay = payOf(props.job, props.locale);
  const facts = [
    props.job.locations.find(Boolean),
    props.job.workplace && t(WORKPLACE_LABELS[props.job.workplace]),
    props.job.contract && t(CONTRACT_LABELS[props.job.contract]),
  ].filter(
    (fact, i, all) => fact && all.findIndex((other) => other === fact) === i,
  );
  return (
    <Frame>
      <Row justify="between" gap={40}>
        <Row gap={20} style={{ minWidth: 0 }}>
          {props.logo && (
            <img
              src={props.logo}
              width={72}
              height={72}
              style={{
                objectFit: "contain",
                borderRadius: 14,
                backgroundColor: "#ffffff",
                padding: 6,
              }}
            />
          )}
          <Text size={34} bold lines={1}>
            {props.job.company}
          </Text>
        </Row>
        <Brand size={56} />
      </Row>
      <Col gap={20}>
        <Title>{titles(props.job, props.locale).shown}</Title>
        <Text size={30} muted lines={1}>
          {facts.join(" · ")}
        </Text>
      </Col>
      <Col gap={4}>
        {pay && (
          <Text size={26} muted>
            {pay.label}
          </Text>
        )}
        {pay && (
          <Text size={46} bold color={props.accent} lines={1}>
            {pay.figure}
          </Text>
        )}
      </Col>
    </Frame>
  );
}

/** What a search or an occupation pays, the page's bar from the lowest to the highest tenth with the middle half in it. */
function PayCard(props: {
  title: string;
  place: string;
  kind: JobKind;
  range: Percentiles;
  count: number;
  currency: string;
  locale: Locale;
  accent: string;
}) {
  const { t } = mailContext(props.locale);
  const keys = SALARY_KIND_KEYS[props.kind];
  const range = props.range;
  const amount = (value: number) =>
    money(Math.round(value), props.currency, props.locale);
  const at = (value: number) =>
    `${((value - range.p10) / Math.max(1, range.p90 - range.p10)) * 100}%`;
  const ends = [
    { label: t("SALARIES.LOW"), value: amount(range.p10) },
    {
      label: t("SALARIES.MIDDLE"),
      value: `${amount(range.p25)} ${t("PAY.TO")} ${amount(range.p75)}`,
    },
    { label: t("SALARIES.HIGH"), value: amount(range.p90) },
  ];
  return (
    <Frame>
      <Row justify="between" align="start" gap={40}>
        <Col gap={0} style={{ minWidth: 0 }}>
          <Title size={props.title.length > 28 ? 46 : 58}>{props.title}</Title>
          <Text size={30} muted>
            {props.place}
          </Text>
        </Col>
        <Brand size={56} />
      </Row>
      <Col gap={0}>
        <Text muted>{t(keys.median)}</Text>
        <Row align="baseline" gap={18}>
          <Text size={104} bold color={props.accent}>
            {amount(range.median)}
          </Text>
          <Text size={34} muted>
            {t(keys.per)}
          </Text>
        </Row>
      </Col>
      <Col gap={18}>
        <div
          style={{
            display: "flex",
            position: "relative",
            height: 20,
            borderRadius: 10,
            backgroundColor: "#cfe6c4",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              left: at(range.p25),
              width: `${((range.p75 - range.p25) / Math.max(1, range.p90 - range.p10)) * 100}%`,
              borderRadius: 10,
              backgroundColor: "#00f0a0",
            }}
          />
          <div
            style={{
              position: "absolute",
              top: -8,
              bottom: -8,
              left: at(range.median),
              width: 8,
              marginLeft: -4,
              borderRadius: 4,
              backgroundColor: INK,
            }}
          />
        </div>
        <Row justify="between">
          {ends.map((end, i) => (
            <Col
              key={end.label}
              gap={0}
              align={i === 0 ? "start" : i === 1 ? "center" : "end"}
            >
              <Text size={24} muted>
                {end.label}
              </Text>
              <Text size={30} bold>
                {end.value}
              </Text>
            </Col>
          ))}
        </Row>
      </Col>
      <Text size={24} muted>
        {t(keys.basedOn, { n: props.count.toLocaleString(props.locale) })}
      </Text>
    </Frame>
  );
}

/** The share images drawn on request, at /api/og/<card>. */
export const og = createOg({
  ...OG_LINKS,
  fallback: "brand",
  maxAge: 24 * 60 * 60,
  // The container has 256 MB.
  cacheBytes: 8 * 1024 * 1024,
  concurrency: 1,
  brand: {
    name: env.VITE_APP_NAME,
    logo: icon,
    accent: "#1c8f4e",
    light: { background: "#ecffe0", text: INK, muted: "#5b635b" },
  },
  fonts: {
    sans: [bytes(interLatin), bytes(interLatinExt)],
    display: [bytes(titilliumLatin), bytes(titilliumLatinExt)],
  },
  themes: ["light"],
  locales: ["en", "de"],
  cards: {
    brand: card({
      draw: () => (
        <Frame align="center" justify="center">
          <Brand size={160} />
        </Frame>
      ),
    }),
    /** The salary search. Without enough jobs there is no card, so nobody puts any words they like on it. */
    salary: card({
      params: ["q", "kind", "country", "currency"],
      data: async ({ params, locale: asked }) => {
        const kind =
          params.kind === JobKind.freelance ? JobKind.freelance : JobKind.job;
        const locale = localeOf(asked);
        const { t } = mailContext(locale);
        const country = payCountryByCode(params.country ?? "");
        const pay = await getSalaries({
          kind,
          q: params.q ?? "",
          country: country?.code ?? "",
          currency: params.currency ?? "",
        });
        if (!pay.range) return null;
        const place = country ? t(country.key) : t("FILTER.ALL");
        return {
          title: params.q || place,
          place: params.q ? place : "",
          kind,
          range: pay.range,
          count: pay.count,
          currency: pay.currency,
          locale,
        };
      },
      draw: (input) => <PayCard {...input.data} accent={input.colors.accent} />,
    }),
    occupation: card({
      params: ["id", "country"],
      data: async ({ params, locale: asked }) => {
        const locale = localeOf(asked);
        const occupation = occupationById(params.id ?? "");
        const country = payCountryByCode(params.country ?? "");
        if (!OCCUPATION_PAGES || !occupation || !country) return null;
        const pay = await getOccupation(occupation.id, {
          country: country.code,
        }).catch(orNull);
        if (!pay) return null;
        return {
          title: occupation.name[locale],
          place: mailContext(locale).t(country.key),
          kind: JobKind.job,
          range: pay.pay.range,
          count: pay.pay.ads,
          currency: pay.currency,
          locale,
        };
      },
      draw: (input) => <PayCard {...input.data} accent={input.colors.accent} />,
    }),
    job: card({
      params: ["id"],
      data: async ({ params, locale: asked }) => {
        const id = Number(params.id);
        if (!Number.isSafeInteger(id) || id <= 0) return null;
        const job = await getJob(id).catch(orNull);
        if (!job) return null;
        const logo = job.logo ? await logoData(job.logo) : null;
        return {
          job,
          logo:
            logo &&
            `data:image/png;base64,${Buffer.from(logo).toString("base64")}`,
          locale: localeOf(asked),
        };
      },
      draw: (input) => <JobCard {...input.data} accent={input.colors.accent} />,
    }),
  },
});
