import { FEATURE_LIST } from "@/lib/config/features";
import { LOCALES, type Locale, type MessageKey } from "@/i18n";
import type { Pathname, StaticPathname } from "@/i18n/routing";
import {
  ApplicationStatus,
  type EventKind,
  ContractKind,
  JobKind,
  WorkingTime,
  type Ir35,
  type PayPeriod,
  Seniority,
  Workplace,
  type SuspectKind,
  type Usage,
} from "@/openapi";
import type { Fit } from "@/lib/match/rate";
import type { LegalSection, NavItem, Theme } from "@/lib/types";

/** Sources whose id does not read as the site's own name. */
export const SOURCE_NAMES: Record<string, string> = {
  arbeitnow: "Arbeitnow",
  ashby: "Ashby",
  eploy: "Eploy",
  greenhouse: "Greenhouse",
  "jobtrain.co.uk": "Jobtrain",
  lever: "Lever",
  personio: "Personio",
  "pinpointhq.com": "Pinpoint",
  recruitee: "Recruitee",
  "successfactors.com": "SuccessFactors",
  talos: "Talos360",
  teamtailor: "Teamtailor",
  workable: "Workable",
  "workday.com": "Workday",
};

/** Sources whose API terms allow showing their jobs but not handing them to Google for Jobs. */
export const NOT_FOR_GOOGLE = ["himalayas.app", "remotive.com"];

/** Boards an application can name as its source, those with a logo in public/providers. */
export const BOARDS = [
  "arbeitsagentur.de",
  "devjobs.at",
  "devjobs.de",
  "freelance.de",
  "freelancermap.de",
  "gulp.de",
  "himalayas.app",
  "indeed.com",
  "join.com",
  "linkedin.com",
  "malt.de",
  "reed.co.uk",
  "stepstone.de",
  "upwork.com",
  "wellfound.com",
  "xing.com",
];

export const PAGE_SIZE = 20;
/** The API serves no page beyond this many jobs. */
export const MAX_LISTED = 10_020;
export const THEME_COOKIE = "theme";
export const LANGUAGE_COOKIE = "language";
export const SIDEBAR_COOKIE = "sidebar_collapsed";
export const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 31536000,
  sameSite: "Lax",
} as const;
export const COLLECTIONS_STORAGE_KEY = "collections";
/** What the API keeps of a note or a step's text and of any other field of an application. */
export const MAX_NOTE = 4000;
export const MAX_FIELD = 500;

const LANGUAGE_META = {
  en: { flag: "icon-[flag--gb-4x3]", label: "LANGUAGE.EN", intl: "en-GB" },
  de: { flag: "icon-[flag--de-4x3]", label: "LANGUAGE.DE", intl: "de-DE" },
} as const satisfies Record<
  Locale,
  { flag: string; label: MessageKey; intl: string }
>;

/** Every served locale with its flag, label and the Intl locale for numbers and dates. */
export const LANGUAGES = LOCALES.map((locale) => ({
  locale,
  ...LANGUAGE_META[locale],
}));

export const intlLocale = (locale: Locale) => LANGUAGE_META[locale].intl;

export const THEMES = ["light", "dark", "system"] as const;

export const THEME_OPTIONS: {
  theme: Theme;
  icon: string;
  label: MessageKey;
}[] = [
  { theme: "light", icon: "icon-[lucide--sun]", label: "THEME.LIGHT" },
  { theme: "dark", icon: "icon-[lucide--moon]", label: "THEME.DARK" },
  { theme: "system", icon: "icon-[lucide--monitor]", label: "THEME.SYSTEM" },
];

/** Status options in tracker order, from the API spec. */
export const STATUSES = Object.values(ApplicationStatus);

export const STATUS_LABELS: Record<ApplicationStatus, MessageKey> = {
  draft: "STATUS.DRAFT",
  received: "STATUS.RECEIVED",
  applied: "STATUS.APPLIED",
  in_contact: "STATUS.IN_CONTACT",
  interviewing: "STATUS.INTERVIEWING",
  offer: "STATUS.OFFER",
  accepted: "STATUS.ACCEPTED",
  rejected: "STATUS.REJECTED",
  withdrawn: "STATUS.WITHDRAWN",
  archived: "STATUS.ARCHIVED",
};

/** The parts of the tracker page in their order, what needs the user first. */
export const APPLICATION_GROUPS = [
  "now",
  "active",
  "waiting",
  "quiet",
  "closed",
] as const;
export type ApplicationGroupId = (typeof APPLICATION_GROUPS)[number];

export const GROUP_LABELS: Record<ApplicationGroupId, MessageKey> = {
  now: "APPLICATIONS.GROUP_NOW",
  active: "APPLICATIONS.GROUP_ACTIVE",
  waiting: "APPLICATIONS.GROUP_WAITING",
  quiet: "APPLICATIONS.GROUP_QUIET",
  closed: "APPLICATIONS.GROUP_CLOSED",
};

/** The step a stage set by hand records, as the API does (archiving records none). */
export const STATUS_EVENT: Record<ApplicationStatus, EventKind | null> = {
  draft: "draft",
  received: "received",
  applied: "applied",
  in_contact: "message_in",
  interviewing: "interview",
  offer: "offer",
  accepted: "accepted",
  rejected: "rejected",
  withdrawn: "withdrawn",
  archived: null,
};

/** The stage a step moves its application to, as the API does. */
/** Outcomes stand out in the tracker, every other stage stays plain. */
export const STATUS_TINTS: Partial<Record<ApplicationStatus, string>> = {
  offer: "border-brand/50 bg-brand/15 dark:bg-brand/15 dark:hover:bg-brand/20",
  accepted:
    "border-brand/50 bg-brand/15 dark:bg-brand/15 dark:hover:bg-brand/20",
  rejected:
    "border-destructive/40 bg-destructive/10 dark:bg-destructive/15 dark:hover:bg-destructive/20",
};

export const EVENT_STATUS: Record<EventKind, ApplicationStatus | null> = {
  draft: "draft",
  received: "received",
  applied: "applied",
  message_out: "applied",
  message_in: "in_contact",
  interview: "interviewing",
  offer: "offer",
  accepted: "accepted",
  rejected: "rejected",
  withdrawn: "withdrawn",
  note: null,
};

/** Event kinds in timeline order, the label and icon each shows. */
export const EVENT_KINDS: { kind: EventKind; key: MessageKey; icon: string }[] =
  [
    { kind: "draft", key: "EVENT.DRAFT", icon: "icon-[lucide--pencil]" },
    { kind: "received", key: "EVENT.RECEIVED", icon: "icon-[lucide--inbox]" },
    { kind: "applied", key: "EVENT.APPLIED", icon: "icon-[lucide--send]" },
    {
      kind: "message_in",
      key: "EVENT.MESSAGE_IN",
      icon: "icon-[lucide--mail]",
    },
    {
      kind: "message_out",
      key: "EVENT.MESSAGE_OUT",
      icon: "icon-[lucide--reply]",
    },
    {
      kind: "interview",
      key: "EVENT.INTERVIEW",
      icon: "icon-[lucide--calendar-clock]",
    },
    { kind: "offer", key: "EVENT.OFFER", icon: "icon-[lucide--file-check]" },
    {
      kind: "accepted",
      key: "EVENT.ACCEPTED",
      icon: "icon-[lucide--circle-check]",
    },
    {
      kind: "rejected",
      key: "EVENT.REJECTED",
      icon: "icon-[lucide--circle-x]",
    },
    {
      kind: "withdrawn",
      key: "EVENT.WITHDRAWN",
      icon: "icon-[lucide--undo-2]",
    },
    { kind: "note", key: "EVENT.NOTE", icon: "icon-[lucide--notebook-pen]" },
  ];

/** Country filter on the job list and the salaries page, empty code means all. */
export const COUNTRY_FILTERS: {
  code: string;
  key: MessageKey;
  icon: string;
}[] = [
  { code: "", key: "FILTER.ALL", icon: "icon-[lucide--globe]" },
  { code: "DE", key: "FILTER.DE", icon: "icon-[flag--de-4x3]" },
  { code: "AT", key: "FILTER.AT", icon: "icon-[flag--at-4x3]" },
  { code: "CH", key: "FILTER.CH", icon: "icon-[flag--ch-4x3]" },
  { code: "GB", key: "FILTER.GB", icon: "icon-[flag--gb-4x3]" },
  { code: "NL", key: "FILTER.NL", icon: "icon-[flag--nl-4x3]" },
  { code: "FR", key: "FILTER.FR", icon: "icon-[flag--fr-4x3]" },
  { code: "ES", key: "FILTER.ES", icon: "icon-[flag--es-4x3]" },
  { code: "IT", key: "FILTER.IT", icon: "icon-[flag--it-4x3]" },
  { code: "IE", key: "FILTER.IE", icon: "icon-[flag--ie-4x3]" },
  { code: "BE", key: "FILTER.BE", icon: "icon-[flag--be-4x3]" },
  { code: "PT", key: "FILTER.PT", icon: "icon-[flag--pt-4x3]" },
];

/** A crawled source's state in the dashboard. */
export const HEALTH_BADGES: Record<
  string,
  {
    key: MessageKey;
    icon: string;
    variant: "destructive" | "outline" | "success" | "secondary";
  }
> = {
  broken: {
    key: "ADMIN.BROKEN",
    icon: "icon-[lucide--circle-x]",
    variant: "destructive",
  },
  stale: {
    key: "ADMIN.STALE",
    icon: "icon-[lucide--clock-alert]",
    variant: "destructive",
  },
  blocked: {
    key: "ADMIN.BLOCKED",
    icon: "icon-[lucide--ban]",
    variant: "secondary",
  },
  flaky: {
    key: "ADMIN.FLAKY",
    icon: "icon-[lucide--triangle-alert]",
    variant: "outline",
  },
  ok: { key: "ADMIN.OK", icon: "icon-[lucide--check]", variant: "success" },
};

/** The countries the jobs list filters by, the codes of COUNTRY_FILTERS. */
export const MARKET_CODES = COUNTRY_FILTERS.map((c) => c.code).filter(Boolean);

/** A job's countries with the markets first, a remote job lists dozens. */
export const marketsFirst = (countries: readonly string[]) =>
  countries.toSorted(
    (a, b) =>
      Number(MARKET_CODES.includes(b)) - Number(MARKET_CODES.includes(a)),
  );

/** Social sign in, each id matches the API route /auth/{id}/login. */
export const SIGNIN_PROVIDERS: { id: string; icon: string; key: MessageKey }[] =
  [
    { id: "google", icon: "icon-[logos--google-icon]", key: "SIGNIN.GOOGLE" },
    { id: "github", icon: "icon-[lucide--github]", key: "SIGNIN.GITHUB" },
    {
      id: "discord",
      icon: "icon-[logos--discord-icon]",
      key: "SIGNIN.DISCORD",
    },
  ];

export const CURRENCIES = ["EUR", "CHF", "GBP", "USD"] as const;
/** The currency of our own plans, the free tier shows 0 in it. */
export const PRICE_CURRENCY = "EUR";
/** werkright Pro for a month before tax. Stripe adds the buyer's VAT, consumers have to see the sum. */
export const PRO_NET = 10;
/** Standard VAT in percent, checked on 2026-12-28. Other countries see the net price and that their tax comes on top. */
export const VAT_RATES: Partial<Record<string, number>> = {
  AT: 20,
  BE: 21,
  BG: 20,
  CH: 8.1,
  CY: 19,
  CZ: 21,
  DE: 19,
  DK: 25,
  EE: 24,
  ES: 21,
  FI: 25.5,
  FR: 20,
  GB: 20,
  GR: 24,
  HR: 25,
  HU: 27,
  IE: 23,
  IT: 22,
  LT: 21,
  LU: 17,
  LV: 21,
  MT: 18,
  NL: 21,
  PL: 23,
  PT: 23,
  RO: 21,
  SE: 25,
  SI: 22,
  SK: 23,
};

export const PERIOD_LABELS = {
  hour: "PERIOD.HOUR",
  day: "PERIOD.DAY",
  week: "PERIOD.WEEK",
  month: "PERIOD.MONTH",
  year: "PERIOD.YEAR",
} satisfies Record<PayPeriod, MessageKey>;

export const CONTRACT_LABELS = {
  permanent: "CONTRACT.PERMANENT",
  fixed_term: "CONTRACT.FIXED_TERM",
  temp_agency: "CONTRACT.TEMP_AGENCY",
  freelance: "CONTRACT.FREELANCE",
  internship: "CONTRACT.INTERNSHIP",
  working_student: "CONTRACT.WORKING_STUDENT",
  apprenticeship: "CONTRACT.APPRENTICESHIP",
} satisfies Record<ContractKind, MessageKey>;

/** A UK contract's IR35 status as the ad states it. */
export const IR35_LABELS = {
  inside: "CONTRACT.IR35_INSIDE",
  outside: "CONTRACT.IR35_OUTSIDE",
} satisfies Record<Ir35, MessageKey>;

/** The contract chip of the jobs list, freelance has its own tab. */
export const CONTRACT_FILTERS = Object.values(ContractKind).filter(
  (k) => k !== ContractKind.freelance,
);

export const WORKING_TIME_FILTERS = Object.values(WorkingTime);

export const WORKING_TIME_LABELS = {
  full_time: "CONTRACT.FULL_TIME",
  part_time: "CONTRACT.PART_TIME",
} satisfies Record<WorkingTime, MessageKey>;

export const SENIORITY_FILTERS = Object.values(Seniority);

/** Translation key of each region the region chip offers (API `services::region`). */
export const REGION_LABELS = {
  DE1: "REGION.DE1",
  DE2: "REGION.DE2",
  DE3: "REGION.DE3",
  DE4: "REGION.DE4",
  DE5: "REGION.DE5",
  DE6: "REGION.DE6",
  DE7: "REGION.DE7",
  DE8: "REGION.DE8",
  DE9: "REGION.DE9",
  DEA: "REGION.DEA",
  DEB: "REGION.DEB",
  DEC: "REGION.DEC",
  DED: "REGION.DED",
  DEE: "REGION.DEE",
  DEF: "REGION.DEF",
  DEG: "REGION.DEG",
  AT11: "REGION.AT11",
  AT12: "REGION.AT12",
  AT13: "REGION.AT13",
  AT21: "REGION.AT21",
  AT22: "REGION.AT22",
  AT31: "REGION.AT31",
  AT32: "REGION.AT32",
  AT33: "REGION.AT33",
  AT34: "REGION.AT34",
  CH011: "REGION.CH011",
  CH012: "REGION.CH012",
  CH013: "REGION.CH013",
  CH021: "REGION.CH021",
  CH022: "REGION.CH022",
  CH023: "REGION.CH023",
  CH024: "REGION.CH024",
  CH025: "REGION.CH025",
  CH031: "REGION.CH031",
  CH032: "REGION.CH032",
  CH033: "REGION.CH033",
  CH040: "REGION.CH040",
  CH051: "REGION.CH051",
  CH052: "REGION.CH052",
  CH053: "REGION.CH053",
  CH054: "REGION.CH054",
  CH055: "REGION.CH055",
  CH056: "REGION.CH056",
  CH057: "REGION.CH057",
  CH061: "REGION.CH061",
  CH062: "REGION.CH062",
  CH063: "REGION.CH063",
  CH064: "REGION.CH064",
  CH065: "REGION.CH065",
  CH066: "REGION.CH066",
  CH070: "REGION.CH070",
  TLC: "REGION.TLC",
  TLD: "REGION.TLD",
  TLE: "REGION.TLE",
  TLF: "REGION.TLF",
  TLG: "REGION.TLG",
  TLH: "REGION.TLH",
  TLI: "REGION.TLI",
  TLJ: "REGION.TLJ",
  TLK: "REGION.TLK",
  TLL: "REGION.TLL",
  TLM: "REGION.TLM",
  TLN: "REGION.TLN",
  NL11: "REGION.NL11",
  NL12: "REGION.NL12",
  NL13: "REGION.NL13",
  NL21: "REGION.NL21",
  NL22: "REGION.NL22",
  NL23: "REGION.NL23",
  NL32: "REGION.NL32",
  NL34: "REGION.NL34",
  NL35: "REGION.NL35",
  NL36: "REGION.NL36",
  NL41: "REGION.NL41",
  NL42: "REGION.NL42",
  FR1: "REGION.FR1",
  FRB: "REGION.FRB",
  FRC: "REGION.FRC",
  FRD: "REGION.FRD",
  FRE: "REGION.FRE",
  FRF: "REGION.FRF",
  FRG: "REGION.FRG",
  FRH: "REGION.FRH",
  FRI: "REGION.FRI",
  FRJ: "REGION.FRJ",
  FRK: "REGION.FRK",
  FRL: "REGION.FRL",
  FRM: "REGION.FRM",
  FRY: "REGION.FRY",
  ES11: "REGION.ES11",
  ES12: "REGION.ES12",
  ES13: "REGION.ES13",
  ES21: "REGION.ES21",
  ES22: "REGION.ES22",
  ES23: "REGION.ES23",
  ES24: "REGION.ES24",
  ES30: "REGION.ES30",
  ES41: "REGION.ES41",
  ES42: "REGION.ES42",
  ES43: "REGION.ES43",
  ES51: "REGION.ES51",
  ES52: "REGION.ES52",
  ES53: "REGION.ES53",
  ES61: "REGION.ES61",
  ES62: "REGION.ES62",
  ES63: "REGION.ES63",
  ES64: "REGION.ES64",
  ES70: "REGION.ES70",
  ITC1: "REGION.ITC1",
  ITC2: "REGION.ITC2",
  ITC3: "REGION.ITC3",
  ITC4: "REGION.ITC4",
  ITF1: "REGION.ITF1",
  ITF2: "REGION.ITF2",
  ITF3: "REGION.ITF3",
  ITF4: "REGION.ITF4",
  ITF5: "REGION.ITF5",
  ITF6: "REGION.ITF6",
  ITG1: "REGION.ITG1",
  ITG2: "REGION.ITG2",
  ITH1: "REGION.ITH1",
  ITH2: "REGION.ITH2",
  ITH3: "REGION.ITH3",
  ITH4: "REGION.ITH4",
  ITH5: "REGION.ITH5",
  ITI1: "REGION.ITI1",
  ITI2: "REGION.ITI2",
  ITI3: "REGION.ITI3",
  ITI4: "REGION.ITI4",
  IE041: "REGION.IE041",
  IE042: "REGION.IE042",
  IE051: "REGION.IE051",
  IE052: "REGION.IE052",
  IE053: "REGION.IE053",
  IE061: "REGION.IE061",
  IE062: "REGION.IE062",
  IE063: "REGION.IE063",
  BE10: "REGION.BE10",
  BE21: "REGION.BE21",
  BE22: "REGION.BE22",
  BE23: "REGION.BE23",
  BE24: "REGION.BE24",
  BE25: "REGION.BE25",
  BE31: "REGION.BE31",
  BE32: "REGION.BE32",
  BE33: "REGION.BE33",
  BE34: "REGION.BE34",
  BE35: "REGION.BE35",
  PT11: "REGION.PT11",
  PT15: "REGION.PT15",
  PT19: "REGION.PT19",
  PT1A: "REGION.PT1A",
  PT1B: "REGION.PT1B",
  PT1C: "REGION.PT1C",
  PT1D: "REGION.PT1D",
  PT20: "REGION.PT20",
  PT30: "REGION.PT30",
} as const;

export type RegionCode = keyof typeof REGION_LABELS;

/** The regions per market: German states, Austrian Bundesländer, Swiss cantons, UK ITL 1 regions, Dutch provinces, French and Italian regions, Spanish autonomous communities, Irish NUTS 3 regions, Belgian provinces, Portuguese NUTS 2 regions. */
export const REGION_CODES: Record<string, readonly RegionCode[]> = {
  DE: [
    "DE1",
    "DE2",
    "DE3",
    "DE4",
    "DE5",
    "DE6",
    "DE7",
    "DE8",
    "DE9",
    "DEA",
    "DEB",
    "DEC",
    "DED",
    "DEE",
    "DEF",
    "DEG",
  ],
  AT: ["AT11", "AT12", "AT13", "AT21", "AT22", "AT31", "AT32", "AT33", "AT34"],
  CH: [
    "CH011",
    "CH012",
    "CH013",
    "CH021",
    "CH022",
    "CH023",
    "CH024",
    "CH025",
    "CH031",
    "CH032",
    "CH033",
    "CH040",
    "CH051",
    "CH052",
    "CH053",
    "CH054",
    "CH055",
    "CH056",
    "CH057",
    "CH061",
    "CH062",
    "CH063",
    "CH064",
    "CH065",
    "CH066",
    "CH070",
  ],
  GB: [
    "TLC",
    "TLD",
    "TLE",
    "TLF",
    "TLG",
    "TLH",
    "TLI",
    "TLJ",
    "TLK",
    "TLL",
    "TLM",
    "TLN",
  ],
  NL: [
    "NL11",
    "NL12",
    "NL13",
    "NL21",
    "NL22",
    "NL23",
    "NL32",
    "NL34",
    "NL35",
    "NL36",
    "NL41",
    "NL42",
  ],
  FR: [
    "FR1",
    "FRB",
    "FRC",
    "FRD",
    "FRE",
    "FRF",
    "FRG",
    "FRH",
    "FRI",
    "FRJ",
    "FRK",
    "FRL",
    "FRM",
    "FRY",
  ],
  ES: [
    "ES11",
    "ES12",
    "ES13",
    "ES21",
    "ES22",
    "ES23",
    "ES24",
    "ES30",
    "ES41",
    "ES42",
    "ES43",
    "ES51",
    "ES52",
    "ES53",
    "ES61",
    "ES62",
    "ES63",
    "ES64",
    "ES70",
  ],
  IT: [
    "ITC1",
    "ITC2",
    "ITC3",
    "ITC4",
    "ITF1",
    "ITF2",
    "ITF3",
    "ITF4",
    "ITF5",
    "ITF6",
    "ITG1",
    "ITG2",
    "ITH1",
    "ITH2",
    "ITH3",
    "ITH4",
    "ITH5",
    "ITI1",
    "ITI2",
    "ITI3",
    "ITI4",
  ],
  IE: ["IE041", "IE042", "IE051", "IE052", "IE053", "IE061", "IE062", "IE063"],
  BE: [
    "BE10",
    "BE21",
    "BE22",
    "BE23",
    "BE24",
    "BE25",
    "BE31",
    "BE32",
    "BE33",
    "BE34",
    "BE35",
  ],
  PT: ["PT11", "PT15", "PT19", "PT1A", "PT1B", "PT1C", "PT1D", "PT20", "PT30"],
};

/** The posted chip: first seen within this many days. */
export const POSTED_FILTERS = ["1", "7", "30"] as const;

export const POSTED_LABELS = {
  "1": "FILTER.POSTED_1",
  "7": "FILTER.POSTED_7",
  "30": "FILTER.POSTED_30",
} satisfies Record<(typeof POSTED_FILTERS)[number], MessageKey>;

export const WORKPLACE_FILTERS = Object.values(Workplace);

/** The 16 job fields (API `services::job_field`, `backup/research/job-fields.md`), the first five are the IT group. */
export const JOB_FIELD_LABELS = {
  software: "JOB_FIELD.SOFTWARE",
  it_ops: "JOB_FIELD.IT_OPS",
  data_ai: "JOB_FIELD.DATA_AI",
  it_consulting: "JOB_FIELD.IT_CONSULTING",
  product_ux: "JOB_FIELD.PRODUCT_UX",
  design_media: "JOB_FIELD.DESIGN_MEDIA",
  marketing: "JOB_FIELD.MARKETING",
  sales_service: "JOB_FIELD.SALES_SERVICE",
  finance_legal: "JOB_FIELD.FINANCE_LEGAL",
  hr_admin: "JOB_FIELD.HR_ADMIN",
  management: "JOB_FIELD.MANAGEMENT",
  engineering: "JOB_FIELD.ENGINEERING",
  production_logistics: "JOB_FIELD.PRODUCTION_LOGISTICS",
  health_social: "JOB_FIELD.HEALTH_SOCIAL",
  education_research: "JOB_FIELD.EDUCATION_RESEARCH",
  retail_hospitality: "JOB_FIELD.RETAIL_HOSPITALITY",
} as const satisfies Record<string, MessageKey>;

type JobField = keyof typeof JOB_FIELD_LABELS;

/** The field chip: every field by default (no value, owner decision 2026-12-19), the IT group, or one field. */
export const FIELD_FILTERS = [
  "it",
  ...Object.keys(JOB_FIELD_LABELS).filter(isJobField),
] as const;

function isJobField(key: string): key is JobField {
  return Object.hasOwn(JOB_FIELD_LABELS, key);
}

export const SENIORITY_LABELS = {
  junior: "SENIORITY.JUNIOR",
  mid: "SENIORITY.MID",
  senior: "SENIORITY.SENIOR",
  lead: "SENIORITY.LEAD",
  head: "SENIORITY.HEAD",
  executive: "SENIORITY.EXECUTIVE",
} satisfies Record<Seniority, MessageKey>;

export const WORKPLACE_LABELS = {
  onsite: "JOB.WORKPLACE.ONSITE",
  hybrid: "JOB.WORKPLACE.HYBRID",
  remote: "JOB.WORKPLACE.REMOTE",
} satisfies Record<Workplace, MessageKey>;

/** The two listing categories, Jobright's segmented switch in the landing header. */
export const KIND_NAV: (NavItem & { kind: JobKind })[] = [
  {
    icon: "icon-[lucide--briefcase]",
    key: "NAV.JOBS",
    path: "/jobs",
    kind: JobKind.job,
  },
  {
    icon: "icon-[lucide--laptop]",
    key: "NAV.FREELANCE",
    path: "/freelance",
    kind: JobKind.freelance,
  },
];

/** The list page of each category. */
export const KIND_LIST = {
  job: "/jobs",
  freelance: "/freelance",
} as const satisfies Record<JobKind, StaticPathname>;

/** What an idea sent through the agent is about (API `services::sources::reports::About`). */
export const SUGGESTION_LABELS: Record<string, MessageKey> = {
  search: "ADMIN.ABOUT.SEARCH",
  job_data: "ADMIN.ABOUT.JOB_DATA",
  applying: "ADMIN.ABOUT.APPLYING",
  tracker: "ADMIN.ABOUT.TRACKER",
  assistant: "ADMIN.ABOUT.ASSISTANT",
  other: "ADMIN.ABOUT.OTHER",
};

/** Headings of the occupations in the pay overview, in its order. */
export const OCCUPATION_GROUPS = [
  { id: "it", key: "OCCUPATION.GROUP.IT" },
  { id: "engineering", key: "OCCUPATION.GROUP.ENGINEERING" },
  { id: "health", key: "OCCUPATION.GROUP.HEALTH" },
  { id: "education", key: "OCCUPATION.GROUP.EDUCATION" },
  { id: "finance", key: "OCCUPATION.GROUP.FINANCE" },
  { id: "business", key: "OCCUPATION.GROUP.BUSINESS" },
  { id: "office", key: "OCCUPATION.GROUP.OFFICE" },
  { id: "sales", key: "OCCUPATION.GROUP.SALES" },
  { id: "retail", key: "OCCUPATION.GROUP.RETAIL" },
  { id: "trades", key: "OCCUPATION.GROUP.TRADES" },
  { id: "construction", key: "OCCUPATION.GROUP.CONSTRUCTION" },
  { id: "production", key: "OCCUPATION.GROUP.PRODUCTION" },
  { id: "logistics", key: "OCCUPATION.GROUP.LOGISTICS" },
  { id: "hospitality", key: "OCCUPATION.GROUP.HOSPITALITY" },
  { id: "services", key: "OCCUPATION.GROUP.SERVICES" },
  { id: "property", key: "OCCUPATION.GROUP.PROPERTY" },
  { id: "legal", key: "OCCUPATION.GROUP.LEGAL" },
  { id: "science", key: "OCCUPATION.GROUP.SCIENCE" },
] as const satisfies { id: string; key: MessageKey }[];

/** The salary page's words, a year of employment or a freelance day. */
export const SALARY_KIND_KEYS = {
  job: {
    label: "SALARIES.EMPLOYED",
    submit: "SALARIES.SUBMIT",
    median: "SALARIES.MEDIAN",
    per: "SALARIES.PER_YEAR",
    basedOn: "SALARIES.BASED_ON",
    note: "SALARIES.NOTE",
    tooFew: "SALARIES.TOO_FEW",
    similar: "SALARIES.SIMILAR",
    similarText: "DETAIL.TOOL_SIMILAR",
  },
  freelance: {
    label: "SALARIES.FREELANCE",
    submit: "SALARIES.SUBMIT_RATE",
    median: "SALARIES.MEDIAN_RATE",
    per: "SALARIES.PER_DAY",
    basedOn: "SALARIES.BASED_ON_PROJECTS",
    note: "SALARIES.NOTE_RATE",
    tooFew: "SALARIES.TOO_FEW_RATE",
    similar: "SALARIES.SIMILAR_RATE",
    similarText: "DETAIL.TOOL_SIMILAR_RATE",
  },
} as const satisfies Record<JobKind, Record<string, MessageKey>>;

export const SALARIES_NAV: NavItem = {
  icon: "icon-[lucide--circle-dollar-sign]",
  key: "NAV.SALARIES",
  path: "/salaries",
};

const MATCH_NAV: NavItem = {
  icon: "icon-[lucide--file-search]",
  key: "MATCH.NAV",
  path: "/match",
};

const EXPLORE_NAV: NavItem[] = [...KIND_NAV, MATCH_NAV, SALARIES_NAV];

/** Result count above a list, by category and plural form. */
export const COUNT_KEYS = {
  job: { one: "JOBS.COUNT_ONE", other: "JOBS.COUNT_OTHER" },
  freelance: {
    one: "JOBS.FREELANCE_COUNT_ONE",
    other: "JOBS.FREELANCE_COUNT_OTHER",
  },
} as const satisfies Record<JobKind, Record<"one" | "other", MessageKey>>;

/** The landing page's words for the category it shows. */
export const LANDING_KIND_KEYS = {
  job: {
    open: "HOME.STAT_OPEN",
    pay: "HOME.STAT_PAY",
    browse: "HOME.F1_CTA",
    live: "HOME.LIVE_LIGHT",
    bubble: "HOME.BUBBLE",
    search: "HOME.SEARCH_TITLE",
  },
  freelance: {
    open: "HOME.STAT_OPEN_FREELANCE",
    pay: "HOME.STAT_PAY_FREELANCE",
    browse: "HOME.F1_CTA_FREELANCE",
    live: "HOME.LIVE_LIGHT_FREELANCE",
    bubble: "HOME.BUBBLE_FREELANCE",
    search: "HOME.SEARCH_TITLE_FREELANCE",
  },
} as const satisfies Record<JobKind, Record<string, MessageKey>>;

export const COLLECTIONS_NAV: NavItem[] = [
  { icon: "icon-[lucide--heart]", key: "NAV.SAVED", path: "/saved" },
  {
    icon: "icon-[lucide--list-checks]",
    key: "NAV.APPLICATIONS",
    path: "/applications",
  },
];

export const SETTINGS_NAV: NavItem = {
  icon: "icon-[lucide--settings]",
  key: "NAV.SETTINGS",
  path: "/settings",
};

export const AGENT_NAV: NavItem = {
  icon: "icon-[lucide--bot]",
  key: "GET_AGENT.TITLE",
  path: "/get-agent",
};

const HELP_NAV: NavItem = {
  icon: "icon-[lucide--life-buoy]",
  key: "HELP.TITLE",
  path: "/docs",
};

const PRICING_NAV: NavItem = {
  icon: "icon-[lucide--tag]",
  key: "PRICING.TITLE",
  path: "/pricing",
};

/** Sidebar sections in Jobright's order, each with its small muted label. */
export const SIDEBAR_SECTIONS: { label: MessageKey; items: NavItem[] }[] = [
  { label: "NAV.EXPLORE", items: EXPLORE_NAV },
  {
    label: "NAV.COLLECTIONS",
    items: [...COLLECTIONS_NAV, AGENT_NAV, HELP_NAV],
  },
];

/** The operator's sidebar, it takes the place of the job seeker's on every /admin page. */
export const ADMIN_SECTIONS: { label: MessageKey; items: NavItem[] }[] = [
  {
    label: "ADMIN.NAV",
    items: [
      { icon: "icon-[lucide--gauge]", key: "ADMIN.TITLE", path: "/admin" },
      {
        icon: "icon-[lucide--briefcase]",
        key: "ADMIN.JOBS_PAGE",
        path: "/admin/jobs",
      },
    ],
  },
  {
    label: "ADMIN.NAV_CRAWL",
    items: [
      {
        icon: "icon-[lucide--rss]",
        key: "ADMIN.SOURCES",
        path: "/admin/sources",
      },
      {
        icon: "icon-[lucide--circle-dashed]",
        key: "ADMIN.COVERAGE_PAGE",
        path: "/admin/coverage",
      },
    ],
  },
  {
    label: "ADMIN.NAV_SITE",
    items: [
      {
        icon: "icon-[lucide--users-round]",
        key: "ADMIN.USERS",
        path: "/admin/users",
      },
      {
        icon: "icon-[lucide--activity]",
        key: "ADMIN.ACTIVITY",
        path: "/admin/activity",
      },
      {
        icon: "icon-[lucide--server]",
        key: "ADMIN.SERVER",
        path: "/admin/server",
      },
    ],
  },
];

/** What the overview asks the operator to look at, the ids of `adminTodo`. */
export const ADMIN_TODO = [
  {
    id: "sources",
    icon: "icon-[lucide--rss]",
    key: "ADMIN.TROUBLED",
    path: "/admin/sources",
  },
  {
    id: "gaps",
    icon: "icon-[lucide--circle-dashed]",
    key: "ADMIN.GAPS",
    path: "/admin/coverage",
  },
  {
    id: "suspects",
    icon: "icon-[lucide--activity]",
    key: "ADMIN.WATCH",
    path: "/admin/activity",
  },
  {
    id: "reports",
    icon: "icon-[lucide--file-x]",
    key: "ADMIN.REPORTS",
    path: "/admin/users",
  },
  {
    id: "server",
    icon: "icon-[lucide--server]",
    key: "ADMIN.SERVER_FULL",
    path: "/admin/server",
  },
] as const;

/** The numbers of a source the dashboard's table shows and sorts by. */
export const ADMIN_SOURCE_COLUMNS = [
  { id: "open", key: "ADMIN.OPEN" },
  { id: "shown", key: "ADMIN.SHOWN" },
  { id: "new_day", key: "ADMIN.NEW_DAY" },
  { id: "new_week", key: "ADMIN.NEW_WEEK" },
] as const;

/** How much an account uses the site. */
export const ADMIN_USER_COLUMNS = [
  { id: "applications", key: "ADMIN.COL_APPLICATIONS" },
  { id: "saved_jobs", key: "ADMIN.COL_JOBS" },
  { id: "saved_searches", key: "ADMIN.COL_SEARCHES" },
] as const;

/** The parts of a country's pay bar, from the ad, from us, none. */
export const ADMIN_PAY_PARTS = [
  { id: "stated", key: "ADMIN.STATED", color: "bg-leaf" },
  { id: "estimated", key: "ADMIN.ESTIMATED", color: "bg-leaf/45" },
  { id: "none", key: "ADMIN.NO_PAY", color: "bg-foreground/15" },
] as const;

/** Pages drawn in Jobright's landing layout instead of the app shell. */
export const LANDING_ROUTES: Pathname[] = [
  "/",
  "/signin",
  ...FEATURE_LIST.map((page) => page.path),
];

/** Landing pages that open with the mint hero across the full width. */
export const HERO_ROUTES: Pathname[] = LANDING_ROUTES.filter(
  (path) => path !== "/signin",
);

/** Jobright forces the icon rail up to 1280px wide. */
export const WIDE_SIDEBAR_QUERY = "(min-width: 80.0625rem)";

export const SAVED_TAB_VALUES = ["all", "open", "searches"] as const;

export const SETTINGS_TAB_VALUES = [
  "appearance",
  "data",
  "account",
  "plan",
] as const;
type SettingsTab = (typeof SETTINGS_TAB_VALUES)[number];

export const SETTINGS_TABS: {
  value: SettingsTab;
  icon: string;
  key: MessageKey;
}[] = [
  {
    value: "appearance",
    icon: "icon-[lucide--palette]",
    key: "SETTINGS.APPEARANCE",
  },
  { value: "data", icon: "icon-[lucide--database]", key: "SETTINGS.DATA" },
  {
    value: "account",
    icon: "icon-[lucide--user-round]",
    key: "SETTINGS.ACCOUNT",
  },
  { value: "plan", icon: "icon-[lucide--gem]", key: "PLAN.TITLE" },
];

/** Every page link, for the footer and the phone tab bar. */
export const ALL_NAV: NavItem[] = [
  ...EXPLORE_NAV,
  ...COLLECTIONS_NAV,
  SETTINGS_NAV,
];

/** Uppercase title in the app header, none on the landing and sign in pages. */
export const PAGE_TITLES: Record<Pathname, MessageKey | null> = {
  "/": null,
  "/jobs": "NAV.JOBS",
  "/jobs/:id": "NAV.JOBS",
  "/jobs/:occupation/:city": "NAV.JOBS",
  "/freelance": "NAV.FREELANCE",
  "/freelance/:id": "NAV.FREELANCE",
  "/saved": "NAV.SAVED",
  "/applications": "NAV.APPLICATIONS",
  "/match": "MATCH.NAV",
  "/salaries": "NAV.SALARIES",
  "/salaries/:occupation/:country": "NAV.SALARIES",
  "/settings": "NAV.SETTINGS",
  "/admin": "ADMIN.TITLE",
  "/admin/jobs": "ADMIN.JOBS_PAGE",
  "/admin/sources": "ADMIN.SOURCES",
  "/admin/coverage": "ADMIN.COVERAGE_PAGE",
  "/admin/server": "ADMIN.SERVER",
  "/admin/users": "ADMIN.USERS",
  "/admin/activity": "ADMIN.ACTIVITY",
  "/signin": null,
  "/privacy": "PRIVACY.TITLE",
  "/imprint": "IMPRINT.TITLE",
  "/contact": "CONTACT.TITLE",
  "/terms": "TERMS.TITLE",
  "/cancel": "DECLARATION.CANCEL_TITLE",
  "/withdraw": "DECLARATION.WITHDRAW_TITLE",
  "/agent": "GET_AGENT.NAV",
  "/get-agent": "GET_AGENT.NAV",
  "/docs": "HELP.TITLE",
  "/docs/:id": "HELP.TITLE",
  "/pricing": "PRICING.TITLE",
  "/security": "PAGES.SECURITY",
  "/about": "PAGES.ABOUT",
  "/employers": "PAGES.EMPLOYERS",
  "/jobs-with-salary": null,
  "/freelance-projects": null,
  "/cv-job-match": null,
  "/application-tracker": null,
  "/apply-with-ai": null,
};

/** Pages with a description of their own for search engines, the rest use the site's. */
export const PAGE_DESCRIPTIONS: Partial<Record<Pathname, MessageKey>> = {
  "/jobs": "META.JOBS",
  "/freelance": "META.FREELANCE",
  "/match": "META.MATCH",
  "/salaries": "META.SALARIES",
  "/docs": "HELP.DESCRIPTION",
  "/pricing": "PRICING.DESCRIPTION",
  "/security": "PAGES.SECURITY_LEAD",
  "/about": "PAGES.ABOUT_LEAD",
  "/employers": "PAGES.EMPLOYERS_LEAD",
  "/jobs-with-salary": "FEATURES.PAY.LEAD",
  "/freelance-projects": "FEATURES.FREELANCE.LEAD",
  "/cv-job-match": "FEATURES.MATCH.LEAD",
  "/application-tracker": "FEATURES.TRACKER.LEAD",
  "/apply-with-ai": "FEATURES.AGENT.LEAD",
};

const PRIVACY_NAV: NavItem = {
  icon: "icon-[lucide--shield]",
  key: "PRIVACY.TITLE",
  path: "/privacy",
};

const IMPRINT_NAV: NavItem = {
  icon: "icon-[lucide--scale]",
  key: "IMPRINT.TITLE",
  path: "/imprint",
};

/** Saved searches in the free plan, the number is the API's `users::plan`. A browser without an account keeps as many. */
export const FREE_SEARCHES = 3;

/** The message of a write the free plan does not allow. */
export const PLAN_LIMIT = "plan limit";

/** The message of a read refused because its address reads too much. */
export const TOO_MANY = "too many reads";

/** Characters of a contact message, the API refuses longer ones. */
export const MAX_CONTACT = 5000;
/** Characters of the reason of a cancellation, the API refuses longer ones. */
export const MAX_REASON = 2000;

/** A CV comparison: titles it searches, jobs per title and characters of each ad. */
export const MATCH_TITLES = 4;
export const MATCH_LIMIT = 40;
export const MATCH_TEXT = 6000;
/** A comparison sends up to a hundred ads with their texts, it counts as this many job reads. */
export const MATCH_READS = 25;
/** Matches shown at once. */
export const MATCH_SHOWN = 15;
/** Where a remembered profile stays, only in this browser and only when the person asks for it. */
export const MATCH_STORAGE_KEY = "match_profile";

export const FIT_LABELS: Record<
  Fit,
  { key: MessageKey; variant: "brand" | "secondary" | "outline" }
> = {
  strong: { key: "MATCH.STRONG", variant: "brand" },
  good: { key: "MATCH.GOOD", variant: "secondary" },
  stretch: { key: "MATCH.STRETCH", variant: "outline" },
  unknown: { key: "MATCH.UNKNOWN", variant: "outline" },
};

/** What each plan allows, the numbers are the API's `users::plan`. */
export const PLAN_ROWS: {
  label: MessageKey;
  free: MessageKey;
  pro: MessageKey;
}[] = [
  { label: "PLAN.ROW_JOBS", free: "PLAN.YES", pro: "PLAN.YES" },
  { label: "PLAN.ROW_APPLY", free: "PLAN.APPLY_FREE", pro: "PLAN.UNLIMITED" },
  {
    label: "PLAN.ROW_SEARCHES",
    free: "PLAN.SEARCHES_FREE",
    pro: "PLAN.UNLIMITED",
  },
  { label: "PLAN.ROW_FORMS", free: "PLAN.FORMS_FREE", pro: "PLAN.FORMS_PRO" },
  { label: "PLAN.ROW_READS", free: "PLAN.READS", pro: "PLAN.READS" },
  { label: "PLAN.ROW_MAIL", free: "PLAN.MAIL_FREE", pro: "PLAN.MAIL_PRO" },
];

/** The limits an account sees its use of. */
export const USAGE_ROWS: { id: keyof Usage; label: MessageKey }[] = [
  { id: "applies", label: "PLAN.ROW_APPLY" },
  { id: "forms", label: "PLAN.ROW_FORMS" },
  { id: "reads", label: "PLAN.ROW_READS" },
  { id: "searches", label: "PLAN.ROW_SEARCHES" },
];

/** What people ask before they pay, in this order. */
export const PRICING_QUESTIONS: { question: MessageKey; answer: MessageKey }[] =
  [
    { question: "PRICING.RENEW_Q", answer: "PRICING.RENEW_A" },
    { question: "PRICING.CANCEL_Q", answer: "PRICING.CANCEL_A" },
    { question: "PRICING.REFUND_Q", answer: "PRICING.REFUND_A" },
    { question: "PRICING.PAY_Q", answer: "PRICING.PAY_A" },
    { question: "PRICING.MONEY_Q", answer: "PRICING.MONEY_A" },
    { question: "PRICING.AI_Q", answer: "PRICING.AI_A" },
  ];

/** Footer links every page must carry, the imprint by law. */
export const LEGAL_NAV: NavItem[] = [
  PRIVACY_NAV,
  { icon: "icon-[lucide--file-text]", key: "TERMS.TITLE", path: "/terms" },
  IMPRINT_NAV,
  {
    icon: "icon-[lucide--file-x]",
    key: "DECLARATION.CANCEL_LINK",
    path: "/cancel",
  },
  {
    icon: "icon-[lucide--undo-2]",
    key: "DECLARATION.WITHDRAW_LINK",
    path: "/withdraw",
  },
];

export const IMPRINT_SECTIONS: LegalSection[] = [
  { title: "IMPRINT.PROVIDER_TITLE", body: "IMPRINT.PROVIDER_BODY" },
  {
    title: "IMPRINT.CONTACT_TITLE",
    body: "IMPRINT.CONTACT_BODY",
    link: { key: "CONTACT.LINK", path: "/contact" },
  },
  { title: "IMPRINT.VAT_TITLE", body: "IMPRINT.VAT_BODY" },
  { title: "IMPRINT.RESPONSIBLE_TITLE", body: "IMPRINT.RESPONSIBLE_BODY" },
  { title: "IMPRINT.DISPUTE_TITLE", body: "IMPRINT.DISPUTE_BODY" },
];

export const PRIVACY_SECTIONS: LegalSection[] = [
  { title: "PRIVACY.CONTROLLER_TITLE", body: "PRIVACY.CONTROLLER_BODY" },
  { title: "PRIVACY.HOSTING_TITLE", body: "PRIVACY.HOSTING_BODY" },
  { title: "PRIVACY.ACCOUNT_TITLE", body: "PRIVACY.ACCOUNT_BODY" },
  { title: "PRIVACY.COLLECTIONS_TITLE", body: "PRIVACY.COLLECTIONS_BODY" },
  { title: "PRIVACY.STORAGE_TITLE", body: "PRIVACY.STORAGE_BODY" },
  { title: "PRIVACY.PLAN_TITLE", body: "PRIVACY.PLAN_BODY" },
  { title: "PRIVACY.JOBS_TITLE", body: "PRIVACY.JOBS_BODY" },
  { title: "PRIVACY.EMAIL_TITLE", body: "PRIVACY.EMAIL_BODY" },
  { title: "PRIVACY.RECIPIENTS_TITLE", body: "PRIVACY.RECIPIENTS_BODY" },
  { title: "PRIVACY.RIGHTS_TITLE", body: "PRIVACY.RIGHTS_BODY" },
  { title: "PRIVACY.CHANGES_TITLE", body: "PRIVACY.CHANGES_BODY" },
];

/** Notices a source's licence requires wherever its ads are shown. */
export const SOURCE_LICENCES: Record<string, MessageKey> = {
  "teaching-vacancies.service.gov.uk": "LICENCE.OGL",
};

export const TERMS_SECTIONS: LegalSection[] = [
  { title: "TERMS.SERVICE_TITLE", body: "TERMS.SERVICE_BODY" },
  { title: "TERMS.NEUTRAL_TITLE", body: "TERMS.NEUTRAL_BODY" },
  { title: "TERMS.SOURCES_TITLE", body: "TERMS.SOURCES_BODY" },
  { title: "TERMS.THIRD_TITLE", body: "TERMS.THIRD_BODY" },
  { title: "TERMS.ACCOUNT_TITLE", body: "TERMS.ACCOUNT_BODY" },
  { title: "TERMS.PLAN_TITLE", body: "TERMS.PLAN_BODY" },
  {
    title: "TERMS.WITHDRAWAL_TITLE",
    body: "TERMS.WITHDRAWAL_BODY",
    link: { key: "DECLARATION.WITHDRAW_LINK", path: "/withdraw" },
  },
  { title: "TERMS.FAIR_TITLE", body: "TERMS.FAIR_BODY" },
  { title: "TERMS.AVAILABILITY_TITLE", body: "TERMS.AVAILABILITY_BODY" },
  { title: "TERMS.LIABILITY_TITLE", body: "TERMS.LIABILITY_BODY" },
  { title: "TERMS.TAKEDOWN_TITLE", body: "TERMS.TAKEDOWN_BODY" },
  { title: "TERMS.CHANGES_TITLE", body: "TERMS.CHANGES_BODY" },
  { title: "TERMS.LAW_TITLE", body: "TERMS.LAW_BODY" },
];

export const SIGNIN_NAV: NavItem = {
  icon: "icon-[lucide--log-in]",
  key: "TOP.SIGN_IN",
  path: "/signin",
};

/** Footer link columns, Jobright's four column layout (the fourth is the GitHub link). */
export const FOOTER_COLUMNS: { title: MessageKey; links: NavItem[] }[] = [
  {
    title: "FOOTER.PRODUCT",
    links: [
      ...EXPLORE_NAV,
      ...COLLECTIONS_NAV,
      AGENT_NAV,
      PRICING_NAV,
      HELP_NAV,
    ],
  },
  {
    title: "FOOTER.FEATURES",
    links: FEATURE_LIST.map((page) => ({
      icon: page.icon,
      key: `FEATURES.${page.id}.NAME`,
      path: page.path,
    })),
  },
  {
    title: "FOOTER.COMPANY",
    links: [
      { icon: "icon-[lucide--info]", key: "PAGES.ABOUT", path: "/about" },
      {
        icon: "icon-[lucide--lock]",
        key: "PAGES.SECURITY",
        path: "/security",
      },
      {
        icon: "icon-[lucide--building-2]",
        key: "PAGES.EMPLOYERS",
        path: "/employers",
      },
      { icon: "icon-[lucide--mail]", key: "CONTACT.TITLE", path: "/contact" },
      SIGNIN_NAV,
      SETTINGS_NAV,
    ],
  },
  { title: "FOOTER.LEGAL", links: LEGAL_NAV },
];

/** Our accounts elsewhere, the footer links them beside GitHub. */
export const SOCIAL_LINKS: { name: string; icon: string; url: string }[] = [
  {
    name: "Discord",
    icon: "icon-[logos--discord-icon]",
    url: "https://discord.gg/psn8V8gNKk",
  },
  {
    name: "Telegram",
    icon: "icon-[logos--telegram]",
    url: "https://t.me/werkright",
  },
  {
    name: "YouTube",
    icon: "icon-[logos--youtube-icon]",
    url: "https://www.youtube.com/@werkright",
  },
  {
    name: "Instagram",
    icon: "icon-[logos--instagram-icon]",
    url: "https://www.instagram.com/werkright/",
  },
  {
    name: "TikTok",
    icon: "icon-[logos--tiktok-icon] dark:invert dark:hue-rotate-180",
    url: "https://www.tiktok.com/@werkright",
  },
  {
    name: "Mastodon",
    icon: "icon-[logos--mastodon-icon]",
    url: "https://mastodon.social/@werkright",
  },
  {
    name: "Bluesky",
    icon: "icon-[logos--bluesky]",
    url: "https://bsky.app/profile/werkright.bsky.social",
  },
  {
    name: "X",
    icon: "icon-[logos--x] dark:invert",
    url: "https://x.com/werkright",
  },
];

/** The agent's repository under the GitHub organisation. */
export const AGENT_REPO = "werkright-agent";

export type AgentSystem = "windows" | "macos" | "linux";

/** The agent per system: the ways to install it, its files and the command an assistant without a shell starts. */
export const AGENT_DOWNLOADS: {
  system: AgentSystem;
  name: string;
  /** `run` gets the address of the newest release. */
  ways: { name: string; run: (release: string) => string }[];
  files: { name: string; file: string }[];
  command: string;
}[] = [
  {
    system: "windows",
    name: "Windows",
    ways: [
      {
        name: "PowerShell",
        run: (
          release,
        ) => `irm ${release}/download/werkright-windows-x64.zip -OutFile "$env:TEMP\\werkright.zip"
Expand-Archive "$env:TEMP\\werkright.zip" "$env:TEMP\\werkright" -Force
Move-Item "$env:TEMP\\werkright\\werkright.exe" "$env:LOCALAPPDATA\\Microsoft\\WindowsApps" -Force`,
      },
      {
        name: "Scoop",
        run: () =>
          `scoop bucket add werkright https://github.com/werkright/scoop-bucket
scoop install werkright`,
      },
    ],
    files: [
      { name: "x64", file: "werkright-windows-x64.zip" },
      { name: "ARM64", file: "werkright-windows-arm64.zip" },
    ],
    command: "werkright",
  },
  {
    system: "macos",
    name: "macOS",
    ways: [
      { name: "Homebrew", run: () => "brew install werkright/tap/werkright" },
    ],
    files: [
      { name: "Apple", file: "werkright-macos-arm64.tar.gz" },
      { name: "Intel", file: "werkright-macos-x64.tar.gz" },
    ],
    // Apps started from the dock do not search Homebrew's folder.
    command: "/opt/homebrew/bin/werkright",
  },
  {
    system: "linux",
    name: "Linux",
    ways: [
      {
        name: "Debian, Ubuntu",
        run: (release) =>
          `curl -fLO ${release}/download/werkright-linux-x64.deb
sudo apt install ./werkright-linux-x64.deb`,
      },
      {
        name: "Fedora",
        run: (release) =>
          `sudo dnf install ${release}/download/werkright-linux-x64.rpm`,
      },
      { name: "Arch", run: () => "yay -S werkright-bin" },
    ],
    files: [
      { name: "x64", file: "werkright-linux-x64.tar.gz" },
      { name: "ARM64", file: "werkright-linux-arm64.tar.gz" },
    ],
    command: "werkright",
  },
];

/** The release file that Claude Desktop installs by itself, for every system. */
export const AGENT_BUNDLE = "werkright.mcpb";

export const AGENT_LOGIN = "werkright login";

/** Assistants with a command that adds a local MCP server. */
export const AGENT_ASSISTANTS = [
  { name: "Claude Code", code: "claude mcp add werkright -- werkright mcp" },
  { name: "Codex", code: "codex mcp add werkright -- werkright mcp" },
] as const;

/** How one application runs, from the form to the tracker. */
export const AGENT_STEPS: {
  icon: string;
  title: MessageKey;
  text: MessageKey;
}[] = [
  {
    icon: "icon-[lucide--file-search]",
    title: "GET_AGENT.READ_TITLE",
    text: "GET_AGENT.READ_TEXT",
  },
  {
    icon: "icon-[lucide--message-square-text]",
    title: "GET_AGENT.PREPARE_TITLE",
    text: "GET_AGENT.PREPARE_TEXT",
  },
  {
    icon: "icon-[lucide--mouse-pointer-click]",
    title: "GET_AGENT.APPROVE_TITLE",
    text: "GET_AGENT.APPROVE_TEXT",
  },
  {
    icon: "icon-[lucide--list-checks]",
    title: "GET_AGENT.TRACK_TITLE",
    text: "GET_AGENT.TRACK_TEXT",
  },
];

/** Application systems whose forms the agent fills. */
export const AGENT_FORMS = [
  "Personio",
  "Teamtailor",
  "Recruitee",
  "Greenhouse",
  "Ashby",
  "Lever",
  "JOIN",
  "softgarden",
  "onlyfy",
  "SmartRecruiters",
  "rexx systems",
  "Workable",
  "d.vinci",
  "BambooHR",
  "Pinpoint",
  "Talos360",
  "HR4YOU",
  "Coveto",
] as const;

export const AGENT_NOTES: { title: MessageKey; text: MessageKey }[] = [
  { title: "GET_AGENT.NOTE_SEND_TITLE", text: "GET_AGENT.NOTE_SEND_TEXT" },
  { title: "GET_AGENT.NOTE_LIMITS_TITLE", text: "GET_AGENT.NOTE_LIMITS_TEXT" },
  { title: "GET_AGENT.NOTE_DATA_TITLE", text: "GET_AGENT.NOTE_DATA_TEXT" },
  {
    title: "GET_AGENT.NOTE_CAPTCHA_TITLE",
    text: "GET_AGENT.NOTE_CAPTCHA_TEXT",
  },
  {
    title: "GET_AGENT.NOTE_ACCOUNT_TITLE",
    text: "GET_AGENT.NOTE_ACCOUNT_TEXT",
  },
  { title: "GET_AGENT.NOTE_SIGNED_TITLE", text: "GET_AGENT.NOTE_SIGNED_TEXT" },
  {
    title: "GET_AGENT.NOTE_BROWSER_TITLE",
    text: "GET_AGENT.NOTE_BROWSER_TEXT",
  },
];

/** Laurel badges under the landing hero. */
export const LANDING_LAURELS: { top: MessageKey; main: MessageKey }[] = [
  { top: "HOME.BADGE_OPEN_TOP", main: "HOME.BADGE_OPEN" },
  { top: "HOME.BADGE_EU_TOP", main: "HOME.BADGE_EU" },
  { top: "HOME.BADGE_FREE_TOP", main: "HOME.BADGE_FREE" },
];

export type LandingFeature = "jobs" | "agent" | "salaries" | "tracker" | "open";

/** The landing feature steps, the picture for each is picked by its id. */
export const LANDING_FEATURES: {
  id: LandingFeature;
  title: MessageKey;
  text: MessageKey;
  cta: MessageKey;
  path: StaticPathname | null;
}[] = [
  {
    id: "jobs",
    title: "HOME.F1_TITLE",
    text: "HOME.F1_TEXT",
    cta: "HOME.F1_CTA",
    path: "/jobs",
  },
  {
    id: "agent",
    title: "HOME.F5_TITLE",
    text: "HOME.F5_TEXT",
    cta: "HOME.F5_CTA",
    path: "/get-agent",
  },
  {
    id: "salaries",
    title: "HOME.F2_TITLE",
    text: "HOME.F2_TEXT",
    cta: "HOME.F2_CTA",
    path: "/salaries",
  },
  {
    id: "tracker",
    title: "HOME.F3_TITLE",
    text: "HOME.F3_TEXT",
    cta: "HOME.F3_CTA",
    path: "/applications",
  },
  {
    id: "open",
    title: "HOME.F4_TITLE",
    text: "HOME.F4_TEXT",
    cta: "HOME.F4_CTA",
    path: null,
  },
];

/** What the agent enters in the hero film, `pay` and `start` are written in the visitor's format. */
export const FILM_FORM: {
  id: "name" | "mail" | "pay" | "start" | "cv";
  label: MessageKey;
  value: MessageKey;
  wide?: true;
}[] = [
  { id: "name", label: "HOME.FILM.NAME", value: "HOME.FILM.NAME_VALUE" },
  { id: "mail", label: "HOME.FILM.MAIL", value: "HOME.FILM.MAIL_VALUE" },
  { id: "pay", label: "HOME.FILM.PAY", value: "HOME.FILM.PAY" },
  { id: "start", label: "HOME.FILM.START", value: "HOME.FILM.START" },
  { id: "cv", label: "HOME.FILM.CV", value: "HOME.FILM.CV_VALUE", wide: true },
];

/** The stages the application in the hero film goes through. */
export const FILM_STATUSES: { id: ApplicationStatus; class: string }[] = [
  { id: ApplicationStatus.applied, class: "bg-black/8" },
  { id: ApplicationStatus.interviewing, class: "bg-brand" },
  { id: ApplicationStatus.offer, class: "bg-leaf text-white" },
];

/** What an ad on the landing page's first picture is praised for. */
export const LANDING_AD_FACTS: Record<JobKind, MessageKey[]> = {
  job: ["HOME.ART.PAY_STATED", "HOME.ART.ORIGINAL"],
  freelance: ["HOME.ART.RATE_STATED", "HOME.ART.ORIGINAL"],
};

/** The two applications on the tracker picture. */
export const LANDING_TRACKED: {
  status: ApplicationStatus;
  note: MessageKey;
  day: string;
  place: string;
}[] = [
  {
    status: ApplicationStatus.interviewing,
    note: "HOME.ART.TALK",
    day: "2027-01-12",
    place: "top-[10.4em] left-[24em]",
  },
  {
    status: ApplicationStatus.applied,
    note: "HOME.ART.FOLLOW_UP",
    day: "2027-01-19",
    place: "top-[29em] left-[11.4em]",
  },
];

/** Our public repositories on the open source picture. */
export const LANDING_REPOS = [
  { name: "werkright", license: "AGPL-3.0" },
  { name: "werkright-api", license: "AGPL-3.0" },
  { name: "werkright-agent", license: "AGPL-3.0" },
  { name: "sitedriver", license: "MIT" },
];

/** Scroll distance per feature step on the landing page, Jobright's 916px. */
export const LANDING_STEP_PX = 916;

export type FaqItem = { q: MessageKey; a: MessageKey; link?: NavItem };

export const LANDING_FAQ: FaqItem[] = [
  { q: "HOME.FAQ_SOURCE_Q", a: "HOME.FAQ_SOURCE_A" },
  { q: "HOME.FAQ_FREE_Q", a: "HOME.FAQ_FREE_A" },
  { q: "HOME.FAQ_ACCOUNT_Q", a: "HOME.FAQ_ACCOUNT_A" },
  { q: "HOME.FAQ_SALARY_Q", a: "HOME.FAQ_SALARY_A" },
  { q: "HOME.FAQ_REGIONS_Q", a: "HOME.FAQ_REGIONS_A" },
  { q: "HOME.FAQ_DATA_Q", a: "HOME.FAQ_DATA_A", link: PRIVACY_NAV },
  { q: "HOME.FAQ_CODE_Q", a: "HOME.FAQ_CODE_A" },
  { q: "HOME.FAQ_MORE_Q", a: "HOME.FAQ_MORE_A", link: IMPRINT_NAV },
];

/** What stands out in the dashboard, `who` is a network, an account's number or an hour. */
export const SUSPECT_LABELS: Record<SuspectKind, MessageKey> = {
  network: "ADMIN.SUSPECT_NETWORK",
  account_reads: "ADMIN.SUSPECT_READS",
  account_forms: "ADMIN.SUSPECT_FORMS",
  peak: "ADMIN.SUSPECT_PEAK",
  signups: "ADMIN.SUSPECT_SIGNUPS",
};

/** What an invitation to Pro starts with in the dashboard, and the most the API takes. */
export const INVITE_SEATS = { start: 1, max: 100 };
export const INVITE_DAYS = { start: 90, max: 366 };

/** Set once the note for early users was closed in this browser. */
export const EARLY_OFFER_STORAGE_KEY = "early_offer_closed";
