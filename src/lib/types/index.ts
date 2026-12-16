import type { StaticPathname } from "@/i18n/routing";
import type { MessageKey } from "@/i18n";
import type { ApplicationStatus, Job } from "@/openapi/model";
import type { THEMES } from "@/lib/config/constants";

export type Theme = (typeof THEMES)[number];

export type SavedJob = { job: Job; savedAt: string };

/** What Jobright's tracker lacks and job seekers ask for: a note and a follow up date. */
export type Application = {
  job: Job;
  status: ApplicationStatus;
  appliedAt: string;
  followUp: string;
  note: string;
};

export type NavItem = {
  icon: string;
  key: MessageKey;
  path: StaticPathname;
};

/** One heading and its text on a legal page. Bodies may hold line breaks. */
export type LegalSection = { title: MessageKey; body: MessageKey };
