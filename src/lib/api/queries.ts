import { query } from "@solidjs/router";
import {
  getJob as fetchJob,
  getSalaries as fetchSalaries,
  listJobs,
} from "../../openapi/client";
import { PAGE_SIZE } from "../config/constants";

export const getJobs = query(
  async (q: string, country: string, page: number) => {
    "use server";
    return listJobs({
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
