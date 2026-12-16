import { query } from "@solidjs/router";
import { env } from "virtual:solid-env/server";
import { ApiError } from "@/server/fetch";
import {
  deleteApplication,
  getJob as fetchJob,
  getMe as fetchMe,
  getSalaries as fetchSalaries,
  importCollections,
  listApplications,
  listJobs,
  listSaved,
  putApplication,
  saveJob,
  unsaveJob,
} from "@/openapi/client";
import type { ApplicationInput, ImportInput, JobKind } from "@/openapi/model";
import { PAGE_SIZE } from "@/lib/config/constants";

export const getJobs = query(
  async (kind: JobKind | "", q: string, country: string, page: number) => {
    "use server";
    return listJobs({
      kind: kind || undefined,
      q: q || undefined,
      country: country || undefined,
      limit: PAGE_SIZE,
      offset: Math.max(0, page - 1) * PAGE_SIZE,
    });
  },
  "jobs",
);

export const getJob = query(async (id: string) => {
  "use server";
  const n = Number(id);
  if (!Number.isSafeInteger(n)) throw new Error("not found");
  return fetchJob(n);
}, "job");

export const getSalaries = query(
  async (q: string, country: string, currency: string) => {
    "use server";
    return fetchSalaries({
      q: q || undefined,
      country: country || undefined,
      currency: currency || undefined,
    });
  },
  "salaries",
);

/** The signed in user, null for visitors. */
export const getMe = query(async () => {
  "use server";
  try {
    return await fetchMe();
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null;
    throw error;
  }
}, "me");

export const getSaved = query(async () => {
  "use server";
  return listSaved();
}, "saved");

export const getApplications = query(async () => {
  "use server";
  return listApplications();
}, "applications");

// Plain server functions, not router actions: a heart click must not revalidate every query.
export async function setSaved(jobId: number, saved: boolean) {
  "use server";
  await (saved ? saveJob(jobId) : unsaveJob(jobId));
}

export async function setApplication(
  jobId: number,
  input: ApplicationInput | null,
) {
  "use server";
  await (input ? putApplication(jobId, input) : deleteApplication(jobId));
}

/** Merges what the browser kept before sign in into the account. */
export async function importLocal(input: ImportInput) {
  "use server";
  await importCollections(input);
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
