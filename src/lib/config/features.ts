import type { MessageKey } from "@/i18n";
import type { StaticPathname } from "@/i18n/routing";
import { JobKind } from "@/openapi";

/** Also the page's section of texts, `FEATURES.<id>`. */
export type FeatureId = "PAY" | "FREELANCE" | "MATCH" | "TRACKER" | "AGENT";

/** A picture: a live job card, a drawing of the landing page, or a sheet with rows. */
export type FeaturePicture =
  | { card: "stated" | "estimated" | "merged" }
  | { art: "jobs" | "agent" | "salaries" | "tracker" }
  | { sheet: SheetId }
  | { chat: true };

export type FeaturePage = {
  id: FeatureId;
  icon: string;
  path: StaticPathname;
  /** Whose live jobs and pay the pictures show. */
  kind: JobKind;
  /** The tool the page is about. */
  tool: StaticPathname;
  /** Its page in the help section. */
  help: string;
  hero: FeaturePicture;
  first: FeaturePicture;
  second: FeaturePicture;
};

export const FEATURE_PAGES: Record<FeatureId, FeaturePage> = {
  PAY: {
    id: "PAY",
    icon: "icon-[lucide--banknote]",
    path: "/jobs-with-salary",
    kind: JobKind.job,
    tool: "/jobs",
    help: "pay-estimate",
    hero: { art: "salaries" },
    first: { card: "stated" },
    second: { card: "estimated" },
  },
  FREELANCE: {
    id: "FREELANCE",
    icon: "icon-[lucide--laptop]",
    path: "/freelance-projects",
    kind: JobKind.freelance,
    tool: "/freelance",
    help: "sources",
    hero: { art: "jobs" },
    first: { card: "estimated" },
    second: { card: "merged" },
  },
  MATCH: {
    id: "MATCH",
    icon: "icon-[lucide--file-search]",
    path: "/cv-job-match",
    kind: JobKind.job,
    tool: "/match",
    help: "account-data",
    hero: { sheet: "match" },
    first: { sheet: "private" },
    second: { sheet: "gap" },
  },
  TRACKER: {
    id: "TRACKER",
    icon: "icon-[lucide--list-checks]",
    path: "/application-tracker",
    kind: JobKind.job,
    tool: "/applications",
    help: "tracker",
    hero: { art: "tracker" },
    first: { sheet: "timeline" },
    second: { sheet: "order" },
  },
  AGENT: {
    id: "AGENT",
    icon: "icon-[lucide--bot]",
    path: "/apply-with-ai",
    kind: JobKind.job,
    tool: "/get-agent",
    help: "first-application",
    hero: { art: "agent" },
    first: { chat: true },
    second: { sheet: "ended" },
  },
};

export const FEATURE_LIST: FeaturePage[] = Object.values(FEATURE_PAGES);

export const FEATURE_ROWS = [1, 2, 3, 4, 5] as const;
export const FEATURE_STEPS = [1, 2, 3, 4] as const;

type SheetId = "match" | "private" | "gap" | "timeline" | "order" | "ended";
type SheetRow = {
  icon: string;
  /** Filled, outlined or grey mark in front of the row. */
  mark: "full" | "line" | "quiet";
  text: MessageKey;
  /** A second line, or a day that is written in the visitor's format. */
  note?: MessageKey;
  day?: string;
  /** Offers to add the row, as the missing skills on the match page do. */
  add?: true;
};

const CHECK = "icon-[lucide--check]";
const PLUS = "icon-[lucide--plus]";

/** The sheets' rows, examples in the words of the real pages. */
export const FEATURE_SHEETS: Record<
  SheetId,
  { title: MessageKey; badge?: MessageKey; rows: SheetRow[] }
> = {
  match: {
    title: "FEATURES.ART.NEEDED",
    badge: "FEATURES.ART.FIT",
    rows: [
      { icon: CHECK, mark: "full", text: "FEATURES.ART.SKILL_1" },
      { icon: CHECK, mark: "full", text: "FEATURES.ART.SKILL_2" },
      { icon: CHECK, mark: "full", text: "FEATURES.ART.SKILL_3" },
      { icon: PLUS, mark: "line", text: "FEATURES.ART.SKILL_4" },
      { icon: PLUS, mark: "line", text: "FEATURES.ART.SKILL_5" },
    ],
  },
  private: {
    title: "FEATURES.ART.YOURS",
    rows: [
      { icon: "icon-[lucide--lock]", mark: "full", text: "FEATURES.ART.CV" },
      {
        icon: "icon-[lucide--lock]",
        mark: "full",
        text: "FEATURES.ART.SKILLS",
      },
      {
        icon: "icon-[lucide--arrow-up-right]",
        mark: "line",
        text: "FEATURES.ART.TITLES",
      },
      {
        icon: "icon-[lucide--arrow-up-right]",
        mark: "line",
        text: "FEATURES.ART.FILTERS",
      },
    ],
  },
  gap: {
    title: "MATCH.OPEN",
    badge: "MATCH.GOOD",
    rows: [
      { icon: PLUS, mark: "line", text: "FEATURES.ART.SKILL_4", add: true },
      { icon: PLUS, mark: "line", text: "FEATURES.ART.SKILL_5", add: true },
    ],
  },
  timeline: {
    title: "NAV.APPLICATIONS",
    badge: "STATUS.INTERVIEWING",
    rows: [
      {
        icon: "icon-[lucide--calendar]",
        mark: "full",
        text: "EVENT.INTERVIEW",
        day: "2027-01-19",
      },
      {
        icon: "icon-[lucide--mail]",
        mark: "line",
        text: "EVENT.MESSAGE_IN",
        day: "2027-01-12",
      },
      {
        icon: "icon-[lucide--send]",
        mark: "line",
        text: "EVENT.APPLIED",
        day: "2027-01-07",
      },
    ],
  },
  order: {
    title: "NAV.APPLICATIONS",
    rows: [
      {
        icon: "icon-[lucide--bell]",
        mark: "full",
        text: "APPLICATIONS.GROUP_NOW",
        note: "FEATURES.ART.NOW",
      },
      {
        icon: "icon-[lucide--message-circle]",
        mark: "line",
        text: "APPLICATIONS.GROUP_ACTIVE",
        note: "FEATURES.ART.ACTIVE",
      },
      {
        icon: "icon-[lucide--hourglass]",
        mark: "line",
        text: "APPLICATIONS.GROUP_WAITING",
        note: "FEATURES.ART.WAITING",
      },
      {
        icon: "icon-[lucide--moon]",
        mark: "quiet",
        text: "APPLICATIONS.GROUP_QUIET",
        note: "FEATURES.ART.QUIET",
      },
    ],
  },
  ended: {
    title: "FEATURES.ART.ENDED",
    rows: [
      {
        icon: CHECK,
        mark: "full",
        text: "FEATURES.ART.SENT",
        note: "FEATURES.ART.SENT_TEXT",
      },
      {
        icon: "icon-[lucide--mail-question-mark]",
        mark: "line",
        text: "FEATURES.ART.SUBMITTED",
        note: "FEATURES.ART.SUBMITTED_TEXT",
      },
      {
        icon: "icon-[lucide--circle-question-mark]",
        mark: "line",
        text: "FEATURES.ART.UNCLEAR",
        note: "FEATURES.ART.UNCLEAR_TEXT",
      },
      {
        icon: "icon-[lucide--x]",
        mark: "quiet",
        text: "FEATURES.ART.NOT_SENT",
        note: "FEATURES.ART.NOT_SENT_TEXT",
      },
    ],
  },
};

export const FEATURE_CHAT: { text: MessageKey; own: boolean }[] = [
  { text: "FEATURES.ART.ASK", own: true },
  { text: "FEATURES.ART.ANSWER", own: false },
  { text: "FEATURES.ART.ASK_2", own: true },
  { text: "FEATURES.ART.ANSWER_2", own: false },
];
