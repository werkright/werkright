import { Show } from "solid-js";
import {
  ContractKind,
  type JobDetail,
  type PayPeriod,
  WorkingTime,
  Workplace,
} from "@/openapi";
import { NOT_FOR_GOOGLE } from "@/lib/config/constants";
import { markdownHtml } from "@/lib/utils/markdown";

const UNIT = {
  hour: "HOUR",
  day: "DAY",
  week: "WEEK",
  month: "MONTH",
  year: "YEAR",
} satisfies Record<PayPeriod, string>;

/** Google's employment types for ours, several may apply. */
function employmentTypes(job: JobDetail): string[] {
  const types: string[] = [];
  if (job.working_time === WorkingTime.full_time) types.push("FULL_TIME");
  if (job.working_time === WorkingTime.part_time) types.push("PART_TIME");
  switch (job.contract) {
    case ContractKind.freelance:
      types.push("CONTRACTOR");
      break;
    case ContractKind.fixed_term:
    case ContractKind.temp_agency:
      types.push("TEMPORARY");
      break;
    case ContractKind.internship:
    case ContractKind.working_student:
    case ContractKind.apprenticeship:
      types.push("INTERN");
      break;
  }
  return types;
}

/**
 * schema.org JobPosting for Google for Jobs, for open jobs only. The salary is the one the ad states, never our
 * estimate.
 */
function jobPosting(job: JobDetail) {
  const pay = job.pay;
  const salary =
    pay?.currency && pay.period && (pay.min ?? pay.max) != null
      ? {
          "@type": "MonetaryAmount",
          currency: pay.currency,
          value: {
            "@type": "QuantitativeValue",
            minValue: pay.min ?? pay.max,
            maxValue: pay.max ?? pay.min,
            unitText: UNIT[pay.period],
          },
        }
      : undefined;
  const remote = job.workplace === Workplace.remote;
  return {
    "@context": "https://schema.org/",
    "@type": "JobPosting",
    title: job.title,
    description: job.description ? markdownHtml(job.description) : job.title,
    datePosted: (job.posted_at ?? job.first_seen).slice(0, 10),
    identifier: { "@type": "PropertyValue", name: "werkright", value: job.id },
    hiringOrganization: job.company
      ? { "@type": "Organization", name: job.company }
      : undefined,
    jobLocation: job.locations.map((place) => ({
      "@type": "Place",
      address: {
        "@type": "PostalAddress",
        addressLocality: place,
        addressCountry: job.countries[0],
      },
    })),
    jobLocationType: remote ? "TELECOMMUTE" : undefined,
    applicantLocationRequirements: remote
      ? job.countries.map((c) => ({ "@type": "Country", name: c }))
      : undefined,
    employmentType: employmentTypes(job),
    baseSalary: salary,
    directApply: false,
  };
}

/** The job's structured data, `<` escaped so the text cannot end the script element. */
export function JobPostingData(props: { job: JobDetail }) {
  return (
    <Show
      when={
        !props.job.closed_at &&
        props.job.company &&
        !NOT_FOR_GOOGLE.includes(props.job.source)
      }
    >
      <script
        type="application/ld+json"
        // oxlint-disable-next-line solid/no-innerhtml -- JSON from our own data with every < escaped
        innerHTML={JSON.stringify(jobPosting(props.job)).replaceAll(
          "<",
          "\\u003c",
        )}
      />
    </Show>
  );
}
