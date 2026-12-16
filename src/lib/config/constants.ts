import type { Locale, MessageKey } from "@/i18n";
import type { Pathname } from "@/i18n/routing";
import { ApplicationStatus } from "@/openapi/model";
import type { LegalSection, NavItem, Theme } from "@/lib/types";

export const PAGE_SIZE = 20;
export const THEME_COOKIE = "theme";
export const COLLECTIONS_STORAGE_KEY = "collections";

export const LANGUAGES: { locale: Locale; flag: string; label: MessageKey }[] =
  [
    { locale: "en", flag: "icon-[flag--us-4x3]", label: "LANGUAGE.EN" },
    { locale: "de", flag: "icon-[flag--de-4x3]", label: "LANGUAGE.DE" },
  ];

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
  applied: "STATUS.APPLIED",
  interviewing: "STATUS.INTERVIEWING",
  offer: "STATUS.OFFER",
  rejected: "STATUS.REJECTED",
  archived: "STATUS.ARCHIVED",
};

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
];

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

export const CURRENCIES = ["EUR", "CHF", "GBP", "USD"];

export const PERIOD_LABELS: Record<string, MessageKey> = {
  hour: "PERIOD.HOUR",
  day: "PERIOD.DAY",
  week: "PERIOD.WEEK",
  month: "PERIOD.MONTH",
  year: "PERIOD.YEAR",
};

export const EXPLORE_NAV: NavItem[] = [
  { icon: "icon-[lucide--briefcase]", key: "NAV.JOBS", path: "/jobs" },
  {
    icon: "icon-[lucide--circle-dollar-sign]",
    key: "NAV.SALARIES",
    path: "/salaries",
  },
];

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

/** Every page link, for the footer and the phone tab bar. */
export const ALL_NAV: NavItem[] = [
  ...EXPLORE_NAV,
  ...COLLECTIONS_NAV,
  SETTINGS_NAV,
];

/** Big display title above app pages, none on the landing page and the job detail. */
export const PAGE_TITLES: Record<Pathname, MessageKey | null> = {
  "/": null,
  "/jobs": "NAV.JOBS",
  "/jobs/:id": null,
  "/saved": "NAV.SAVED",
  "/applications": "NAV.APPLICATIONS",
  "/salaries": "NAV.SALARIES",
  "/settings": "NAV.SETTINGS",
  "/signin": null,
  "/privacy": "PRIVACY.TITLE",
  "/imprint": "IMPRINT.TITLE",
  "/terms": "TERMS.TITLE",
};

/** Footer links every page must carry, the imprint by law. */
export const LEGAL_NAV: NavItem[] = [
  { icon: "icon-[lucide--shield]", key: "PRIVACY.TITLE", path: "/privacy" },
  { icon: "icon-[lucide--file-text]", key: "TERMS.TITLE", path: "/terms" },
  { icon: "icon-[lucide--scale]", key: "IMPRINT.TITLE", path: "/imprint" },
];

export const IMPRINT_SECTIONS: LegalSection[] = [
  { title: "IMPRINT.PROVIDER_TITLE", body: "IMPRINT.PROVIDER_BODY" },
  { title: "IMPRINT.CONTACT_TITLE", body: "IMPRINT.CONTACT_BODY" },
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
  { title: "PRIVACY.JOBS_TITLE", body: "PRIVACY.JOBS_BODY" },
  { title: "PRIVACY.EMAIL_TITLE", body: "PRIVACY.EMAIL_BODY" },
  { title: "PRIVACY.RECIPIENTS_TITLE", body: "PRIVACY.RECIPIENTS_BODY" },
  { title: "PRIVACY.RIGHTS_TITLE", body: "PRIVACY.RIGHTS_BODY" },
  { title: "PRIVACY.CHANGES_TITLE", body: "PRIVACY.CHANGES_BODY" },
];

export const TERMS_SECTIONS: LegalSection[] = [
  { title: "TERMS.SERVICE_TITLE", body: "TERMS.SERVICE_BODY" },
  { title: "TERMS.NEUTRAL_TITLE", body: "TERMS.NEUTRAL_BODY" },
  { title: "TERMS.SOURCES_TITLE", body: "TERMS.SOURCES_BODY" },
  { title: "TERMS.THIRD_TITLE", body: "TERMS.THIRD_BODY" },
  { title: "TERMS.ACCOUNT_TITLE", body: "TERMS.ACCOUNT_BODY" },
  { title: "TERMS.FAIR_TITLE", body: "TERMS.FAIR_BODY" },
  { title: "TERMS.AVAILABILITY_TITLE", body: "TERMS.AVAILABILITY_BODY" },
  { title: "TERMS.LIABILITY_TITLE", body: "TERMS.LIABILITY_BODY" },
  { title: "TERMS.TAKEDOWN_TITLE", body: "TERMS.TAKEDOWN_BODY" },
  { title: "TERMS.CHANGES_TITLE", body: "TERMS.CHANGES_BODY" },
  { title: "TERMS.LAW_TITLE", body: "TERMS.LAW_BODY" },
];
