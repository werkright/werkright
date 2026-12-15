import { query } from "@solidjs/router";
import { apiGet } from "../server/api";

export type Pay = {
  min: number | null;
  max: number | null;
  currency: string | null;
  period: string | null;
};

export type Job = {
  id: number;
  source: string;
  url: string;
  title: string;
  company: string | null;
  locations: string[];
  countries: string[];
  workplace: string | null;
  employment_type: string | null;
  pay: Pay | null;
  pay_text: string | null;
  posted_at: string | null;
  first_seen: string;
};

export type JobDetail = Job & { description: string | null };
export type JobPage = { total: number; jobs: Job[] };
export const PAGE_SIZE = 20;

export const getJobs = query(
  async (q: string, country: string, page: number) => {
    "use server";
    const params = new URLSearchParams({
      limit: String(PAGE_SIZE),
      offset: String(Math.max(0, page - 1) * PAGE_SIZE),
    });
    if (q) params.set("q", q);
    if (country) params.set("country", country);
    return apiGet<JobPage>(`/v1/jobs?${params}`);
  },
  "jobs",
);

export const getJob = query(async (id: string) => {
  "use server";
  return apiGet<JobDetail>(`/v1/jobs/${encodeURIComponent(id)}`);
}, "job");
