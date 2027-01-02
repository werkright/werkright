import { FEATURE_PAGES, type FeatureId } from "@/lib/config/features";
import { query } from "@solidjs/router";
import { getRequestEvent, markSafeError, redirect } from "@solidjs/web";
import { localeOf, type Locale } from "@/i18n";
import { isReader } from "@/server/reader";
import { admitReads } from "@/server/visitors";
import { jobIdOf, jobParam, jobPath } from "@/lib/utils/slug";
import { env } from "virtual:solid-env/server";
import { ApiError, hasSession, NOT_FOUND } from "@/server/fetch";
import {
  deleteAgent,
  deleteApplication,
  deleteEvent,
  deleteMe,
  getJob as fetchJob,
  jobTranslation,
  getMe as fetchMe,
  adminStats,
  adminUsers,
  addCode,
  deleteCode,
  listCodes,
  getOccupation as fetchOccupation,
  getOccupationCity as fetchOccupationCity,
  getSalaries as fetchSalaries,
  importCollections,
  jobFacets,
  grantAgent,
  listAgents,
  listApplications,
  listJobs,
  listOccupations,
  listSaved,
  listSearches,
  cancelPlan,
  getPlan as fetchPlan,
  refreshPlan,
  resumePlan,
  redeemCode,
  subscribe,
  patchApplication,
  postApplication,
  postContact,
  postDeclaration,
  postEvents,
  putSearch,
  deleteSearch,
  saveJob,
  unsaveJob,
  Workplace,
} from "@/openapi";
import {
  JobKind,
  type Job,
  type ApplicationInput,
  type ApplicationPatch,
  type DeclarationInput,
  type EventInput,
  type GrantInput,
  type ImportInput,
  type SavedSearch,
} from "@/openapi";
import {
  MATCH_LIMIT,
  MATCH_READS,
  MATCH_TEXT,
  MATCH_TITLES,
  PAGE_SIZE,
  PLAN_LIMIT,
} from "@/lib/config/constants";
import {
  localizedHref,
  readSearch,
  searches,
  type RouteSearch,
} from "@/i18n/routing";

/** The filters of the list routes as the API reads them, for the list and its chip counts alike. */
function listFilter(kind: JobKind, search: RouteSearch<"/jobs">) {
  return {
    kind,
    q: search.q,
    country: search.country,
    contract: search.contract || undefined,
    time: search.time || undefined,
    level: search.level || undefined,
    field: search.field || undefined,
    region: search.region || undefined,
    workplace: search.workplace || undefined,
    posted: search.posted ? Number(search.posted) : undefined,
    pay: search.pay || undefined,
  };
}

/** English visitors get UK and English language ads first. */
export const getJobs = query(
  async (kind: JobKind, search: RouteSearch<"/jobs">, locale: Locale) => {
    "use server";
    await admitReads();
    return listJobs({
      ...listFilter(kind, search),
      lang: locale,
      translate: locale === "en" && isReader(),
      limit: PAGE_SIZE,
      offset: Math.max(0, search.page - 1) * PAGE_SIZE,
    });
  },
  "jobs",
);

/** The landing page's jobs: from employers' own systems, one per company, in the visitor's language. */
export const getLandingJobs = query(async (kind: JobKind, locale: Locale) => {
  "use server";
  return listJobs({ kind, lang: locale, mixed: true, limit: PAGE_SIZE });
}, "landing-jobs");

export const getJobFacets = query(
  async (kind: JobKind, search: RouteSearch<"/jobs">) => {
    "use server";
    return jobFacets(listFilter(kind, search));
  },
  "jobFacets",
);

/** A job by its page's path segment, on the detail route it was opened under. Another title after the id, or the
 * other route (a freelance project opened as a job), answers with a permanent redirect to the job's own address, so
 * every job has one address in search engines and old links keep working. */
export const getJob = query(
  async (
    param: string,
    locale: Locale,
    path: "/jobs/:id" | "/freelance/:id",
  ) => {
    "use server";
    const id = jobIdOf(param);
    if (id === undefined) throw markSafeError(new Error(NOT_FOUND));
    await admitReads();
    const job = await fetchJob(id);
    const own = jobParam(job);
    if (param !== own || path !== jobPath(job))
      throw redirect(localizedHref(locale, jobPath(job), { id: own }), 301);
    return job;
  },
  "job",
);

/** A German job in English, null without a translation. Read after the page is open, a preload never asks for it. */
export const getTranslation = query(async (id: number) => {
  "use server";
  return isReader() ? jobTranslation(id) : null;
}, "translation");

export const getSalaries = query(
  async (kind: JobKind, q: string, country: string, currency: string) => {
    "use server";
    return fetchSalaries({ kind, q, country, currency });
  },
  "salaries",
);

/** Pay by occupation in one country. */
export const getOccupations = query(async (country: string) => {
  "use server";
  return listOccupations({ country });
}, "occupations");

/** One occupation's pay, null when too few ads there state any. */
export const getOccupation = query(async (id: string, country: string) => {
  "use server";
  try {
    return await fetchOccupation(id, { country });
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND) return null;
    throw error;
  }
}, "occupation");

/** One occupation's open jobs in a city, null when there are too few. */
export const getOccupationCity = query(async (id: string, city: string) => {
  "use server";
  try {
    return await fetchOccupationCity(id, city);
  } catch (error) {
    if (error instanceof Error && error.message === NOT_FOUND) return null;
    throw error;
  }
}, "occupation-city");

const rated = (job: Job) =>
  job.pay?.period === "day" || job.pay?.period === "hour";

/** A feature page's example jobs. For projects IT ones near the reader, those that name a rate first. */
export const getFeatureJobs = query(async (kind: JobKind, locale: Locale) => {
  "use server";
  if (kind === JobKind.job)
    return listJobs({ kind, lang: locale, mixed: true, limit: PAGE_SIZE });
  const page = await listJobs({
    kind,
    lang: locale,
    field: "it",
    country: locale === "de" ? "DE,AT,CH" : "GB,IE",
    limit: 3 * PAGE_SIZE,
  });
  return {
    ...page,
    jobs: page.jobs.toSorted((a, b) => Number(rated(b)) - Number(rated(a))),
  };
}, "feature-jobs");

/** What a feature page's pictures show. */
export function preloadFeature(id: FeatureId, pathname: string) {
  const { kind } = FEATURE_PAGES[id];
  void getFeatureJobs(kind, localeOf(pathname));
  void getSalaries(kind, "", "", "");
}

/** Null for everybody but the operator. */
async function forOperator<T>(read: () => Promise<T>) {
  if (!hasSession()) return null;
  try {
    return await read();
  } catch (error) {
    if (error instanceof ApiError && [401, 404].includes(error.status))
      return null;
    throw error;
  }
}

export const getAdminStats = query(async () => {
  "use server";
  return forOperator(adminStats);
}, "admin-stats");

export const getAdminUsers = query(async () => {
  "use server";
  return forOperator(adminUsers);
}, "admin-users");

export const getAdminCodes = query(async () => {
  "use server";
  return forOperator(listCodes);
}, "admin-codes");

/** A new invitation to the paid plan for so many accounts, each for so many days. */
export async function createCode(days: number, seats: number) {
  "use server";
  await addCode({ days, seats });
}

/** Closes an invitation, who used it keeps the plan. */
export async function closeCode(code: string) {
  "use server";
  await deleteCode(code);
}

/** The signed in user, null for visitors, whose pages then open without the API too. */
export async function readMe() {
  "use server";
  if (!hasSession()) return null;
  try {
    return await fetchMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}

export const getMe = query(readMe, "me");

/** Deletes the signed in account with everything in it, `plan` when a paid plan would go on. */
export async function deleteAccount(): Promise<"plan" | null> {
  "use server";
  try {
    await deleteMe();
    return null;
  } catch (error) {
    if (error instanceof ApiError && error.status === 402) return "plan";
    throw error;
  }
}

/** The country a visitor's request comes from, for the VAT in the price. Cloudflare names it, Germany where it does not. */
export const getBuyerCountry = query(async () => {
  "use server";
  const code = getRequestEvent()?.request.headers.get("cf-ipcountry");
  return !code || code === "XX" || code === "T1" ? "DE" : code;
}, "buyer-country");

export const getSaved = query(async () => {
  "use server";
  return listSaved();
}, "saved");

export const getSearches = query(async () => {
  "use server";
  return listSearches();
}, "searches");

export async function setSearch(search: SavedSearch | null, key: string) {
  "use server";
  try {
    await (search ? putSearch(search) : deleteSearch({ key }));
  } catch (error) {
    // Marked safe, else a production server function replaces the message.
    if (error instanceof ApiError && error.status === 402)
      throw markSafeError(new Error(PLAN_LIMIT));
    throw error;
  }
}

/** Jobs of a saved search first found after `since`, a lower bound when `capped`. */
export const getNewJobs = query(
  async (
    kind: JobKind,
    path: "/jobs" | "/freelance",
    search: string,
    since: string,
  ) => {
    "use server";
    const page = await listJobs({
      ...listFilter(kind, readSearch(searches[path], `?${search}`)),
      since,
      limit: 1,
    });
    return { total: page.total, capped: page.capped };
  },
  "newJobs",
);

export const getApplications = query(async () => {
  "use server";
  return listApplications();
}, "applications");

// Plain server functions, not router actions: a heart click must not revalidate every query.
export async function setSaved(jobId: number, saved: boolean) {
  "use server";
  await (saved ? saveJob(jobId) : unsaveJob(jobId));
}

/** Creates the application or updates the one for the same job, returns it with its timeline. */
export async function createApplication(input: ApplicationInput) {
  "use server";
  return postApplication(input);
}

export async function updateApplication(id: number, patch: ApplicationPatch) {
  "use server";
  return patchApplication(id, patch);
}

export async function removeApplication(id: number) {
  "use server";
  await deleteApplication(id);
}

export async function addEvents(id: number, events: EventInput[]) {
  "use server";
  return postEvents(id, events);
}

export async function removeEvent(id: number, eventId: number) {
  "use server";
  await deleteEvent(id, eventId);
}

/** Agents connected to the account. */
export const getAgents = query(async () => {
  "use server";
  return listAgents();
}, "agents");

export async function disconnectAgent(id: number) {
  "use server";
  await deleteAgent(id);
}

/** The signed in user approved an agent, the code goes to the agent's loopback address. */
export async function approveAgent(input: GrantInput) {
  "use server";
  return grantAgent(input);
}

/** Merges what the browser kept before sign in into the account. */
export async function importLocal(input: ImportInput) {
  "use server";
  await importCollections(input);
}

/** What leaves the browser of a CV comparison: job titles and filters, never the CV or the skills. */
export type MatchSearch = {
  titles: string[];
  kind: JobKind;
  country: string;
  region: string;
  remote: boolean;
};

/** Jobs for a CV comparison with their ad texts, the comparison itself runs in the browser. Sent as a body, so nothing stands in an address or a log. */
export async function findMatches(search: MatchSearch) {
  "use server";
  await admitReads(MATCH_READS);
  const pages = await Promise.all(
    search.titles.slice(0, MATCH_TITLES).map((q) =>
      listJobs({
        q: q.slice(0, 80),
        kind: search.kind,
        country: search.country || undefined,
        region: search.region || undefined,
        workplace: search.remote ? Workplace.remote : undefined,
        texts: true,
        limit: MATCH_LIMIT,
      }),
    ),
  );
  const seen = new Set<number>();
  const jobs = [];
  // The best hit of every title first, then the second ones.
  for (let rank = 0; rank < MATCH_LIMIT; rank++)
    for (const page of pages) {
      const job = page.jobs[rank];
      if (!job || seen.has(job.lead_id)) continue;
      seen.add(job.lead_id);
      jobs.push({ ...job, text: job.text?.slice(0, MATCH_TEXT) ?? null });
    }
  return {
    total: pages.reduce((sum, page) => sum + page.total, 0),
    jobs: jobs.slice(0, 100),
  };
}

/** The user's plan. `returned` reads it from Stripe again, the person may come from the payment page. */
export const getPlan = query(async (returned: boolean) => {
  "use server";
  return returned ? refreshPlan().catch(() => fetchPlan()) : fetchPlan();
}, "plan");

/** The address of the payment page. */
export async function startCheckout(locale: Locale) {
  "use server";
  return (await subscribe({ locale })).url;
}

/** Uses an invitation to the paid plan. */
export async function redeemPlanCode(code: string) {
  "use server";
  return redeemCode({ code });
}

/** Ends the plan after the paid month or takes that back. */
export async function endPlan(end: boolean) {
  "use server";
  return end ? cancelPlan() : resumePlan();
}

const visitor = () =>
  getRequestEvent()?.request.headers.get("cf-connecting-ip") ?? "unknown";

/** A cancellation or withdrawal by anyone, confirmed by mail. A filled trap is a program, it gets no error. */
export async function sendDeclaration(
  input: Omit<DeclarationInput, "visitor"> & { trap: string },
) {
  "use server";
  if (input.trap) return;
  await postDeclaration({
    kind: input.kind,
    locale: input.locale,
    name: input.name,
    email: input.email,
    contract: input.contract,
    reason: input.reason,
    ends: input.ends,
    visitor: visitor(),
  });
}

/** A message to the operator. A filled trap is a program, it gets no error. */
export async function sendContact(input: {
  email: string;
  message: string;
  trap: string;
}) {
  "use server";
  if (input.trap) return;
  await postContact({
    email: input.email,
    message: input.message,
    visitor: visitor(),
  });
}

/** Who runs the site, for the imprint and the privacy policy. */
export const getLegal = query(async () => {
  "use server";
  return {
    name: env.WR_LEGAL_NAME,
    address: env.WR_LEGAL_ADDRESS.replaceAll("\\n", "\n"),
    vatId: env.WR_LEGAL_VAT_ID,
    email: env.WR_CONTACT_EMAIL,
  };
}, "legal");
