/** @jsxImportSource ogwrap */
import { card, createOg } from "ogwrap";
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
const dataUrl = (type: string, data: string | Uint8Array) =>
  `data:${type};base64,${Buffer.from(data).toString("base64")}`;

const ICON = dataUrl("image/svg+xml", icon);
const INK = "#0a0a0a";
const MUTED = "#5b635b";
const LEAF = "#1c8f4e";
const MINT = "#ecffe0";

/** Long titles get smaller letters before they are cut after three lines. */
const titleSize = (length: number) =>
  length > 90 ? 52 : length > 55 ? 60 : 72;

const localeOf = (value: string | undefined): Locale =>
  value === "de" ? "de" : "en";

/** What the API does not know has no card, any other failure is one. */
const orNull = (error: unknown) => {
  if (error instanceof Error && error.message === NOT_FOUND) return null;
  throw error;
};

function Brand(props: { size: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: props.size / 4 }}>
      <img src={ICON} width={props.size} height={props.size} />
      <span
        style={{
          fontFamily: "Titillium Web",
          fontWeight: 700,
          fontSize: props.size * 0.75,
        }}
      >
        {env.VITE_APP_NAME}
      </span>
    </div>
  );
}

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

function JobCard(props: { job: Job; logo: string | null; locale: Locale }) {
  const { t } = mailContext(props.locale);
  const title = titles(props.job, props.locale).shown;
  const pay = payOf(props.job, props.locale);
  const facts = [
    props.job.locations.find(Boolean),
    props.job.workplace && t(WORKPLACE_LABELS[props.job.workplace]),
    props.job.contract && t(CONTRACT_LABELS[props.job.contract]),
  ].filter(
    (fact, i, all) => fact && all.findIndex((other) => other === fact) === i,
  );
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "56px 64px",
        backgroundColor: MINT,
        color: INK,
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 20,
            minWidth: 0,
          }}
        >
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
          <span style={{ fontSize: 34, fontWeight: 600, lineClamp: 1 }}>
            {props.job.company}
          </span>
        </div>
        <Brand size={52} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <span
          style={{
            fontFamily: "Titillium Web",
            fontWeight: 700,
            fontSize: titleSize(title.length),
            lineHeight: 1.12,
            letterSpacing: "-0.01em",
            lineClamp: 3,
          }}
        >
          {title}
        </span>
        <span style={{ fontSize: 30, color: MUTED, lineClamp: 1 }}>
          {facts.join(" · ")}
        </span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
        {pay && <span style={{ fontSize: 26, color: MUTED }}>{pay.label}</span>}
        {pay && (
          <span
            style={{ fontSize: 46, fontWeight: 700, color: LEAF, lineClamp: 1 }}
          >
            {pay.figure}
          </span>
        )}
      </div>
    </div>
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
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        width: "100%",
        height: "100%",
        padding: "56px 64px",
        backgroundColor: MINT,
        color: INK,
        fontFamily: "Inter",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 40,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", minWidth: 0 }}>
          <span
            style={{
              fontFamily: "Titillium Web",
              fontWeight: 700,
              fontSize: props.title.length > 28 ? 46 : 58,
              lineHeight: 1.12,
              lineClamp: 2,
            }}
          >
            {props.title}
          </span>
          <span style={{ fontSize: 30, color: MUTED }}>{props.place}</span>
        </div>
        <Brand size={52} />
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <span style={{ fontSize: 28, color: MUTED }}>{t(keys.median)}</span>
        <div style={{ display: "flex", alignItems: "baseline", gap: 18 }}>
          <span style={{ fontSize: 104, fontWeight: 800, color: LEAF }}>
            {amount(range.median)}
          </span>
          <span style={{ fontSize: 34, color: MUTED }}>{t(keys.per)}</span>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          {ends.map((end, i) => (
            <div
              key={end.label}
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: ["flex-start", "center", "flex-end"][i],
              }}
            >
              <span style={{ fontSize: 24, color: MUTED }}>{end.label}</span>
              <span style={{ fontSize: 30, fontWeight: 600 }}>{end.value}</span>
            </div>
          ))}
        </div>
      </div>
      <span style={{ fontSize: 24, color: MUTED }}>
        {t(keys.basedOn, { n: props.count.toLocaleString(props.locale) })}
      </span>
    </div>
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
  takumi: {
    fonts: [
      { name: "Inter", data: bytes(interLatin) },
      { name: "Inter", data: bytes(interLatinExt) },
      { name: "Titillium Web", weight: 700, data: bytes(titilliumLatin) },
      { name: "Titillium Web", weight: 700, data: bytes(titilliumLatinExt) },
    ],
  },
  cards: {
    brand: card({
      params: [],
      draw: () => (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "100%",
            height: "100%",
            backgroundColor: MINT,
            color: INK,
          }}
        >
          <Brand size={140} />
        </div>
      ),
    }),
    /** The salary search. Without enough jobs there is no card, so nobody puts any words they like on it. */
    salary: card({
      params: ["q", "kind", "country", "currency", "locale"],
      draw: async (params) => {
        const kind =
          params.kind === JobKind.freelance ? JobKind.freelance : JobKind.job;
        const locale = localeOf(params.locale);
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
        return (
          <PayCard
            title={params.q || place}
            place={params.q ? place : ""}
            kind={kind}
            range={pay.range}
            count={pay.count}
            currency={pay.currency}
            locale={locale}
          />
        );
      },
    }),
    occupation: card({
      params: ["id", "country", "locale"],
      draw: async (params) => {
        const locale = localeOf(params.locale);
        const occupation = occupationById(params.id ?? "");
        const country = payCountryByCode(params.country ?? "");
        if (!OCCUPATION_PAGES || !occupation || !country) return null;
        const pay = await getOccupation(occupation.id, {
          country: country.code,
        }).catch(orNull);
        if (!pay) return null;
        return (
          <PayCard
            title={occupation.name[locale]}
            place={mailContext(locale).t(country.key)}
            kind={JobKind.job}
            range={pay.pay.range}
            count={pay.pay.ads}
            currency={pay.currency}
            locale={locale}
          />
        );
      },
    }),
    job: card({
      params: ["id", "locale"],
      draw: async (params) => {
        const id = Number(params.id);
        if (!Number.isSafeInteger(id) || id <= 0) return null;
        const job = await getJob(id).catch(orNull);
        if (!job) return null;
        const logo = job.logo ? await logoData(job.logo) : null;
        return (
          <JobCard
            job={job}
            logo={logo && dataUrl("image/png", logo)}
            locale={localeOf(params.locale)}
          />
        );
      },
    }),
  },
});
