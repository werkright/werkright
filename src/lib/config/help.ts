import type { Locale, MessageKey } from "@/i18n";

export type HelpPage = {
  /** Also the name of its texts, `src/content/help/<id>.<locale>.md`. */
  id: string;
  slug: Record<Locale, string>;
  title: MessageKey;
  lead: MessageKey;
  /** Day of the last change of what it says. */
  updated: string;
};

/** The help section's menu, in reading order. */
export const HELP_SECTIONS: {
  title: MessageKey;
  icon: string;
  pages: HelpPage[];
}[] = [
  {
    title: "HELP.START",
    icon: "icon-[lucide--compass]",
    pages: [
      {
        id: "first-steps",
        slug: { en: "first-steps", de: "erste-schritte" },
        title: "HELP.FIRST_STEPS",
        lead: "HELP.FIRST_STEPS_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "account-data",
        slug: { en: "account-and-data", de: "konto-und-daten" },
        title: "HELP.ACCOUNT_DATA",
        lead: "HELP.ACCOUNT_DATA_LEAD",
        updated: "2026-12-27",
      },
    ],
  },
  {
    title: "HELP.PAY",
    icon: "icon-[lucide--circle-dollar-sign]",
    pages: [
      {
        id: "pay-estimate",
        slug: { en: "how-we-estimate-pay", de: "so-schaetzen-wir-gehaelter" },
        title: "HELP.PAY_ESTIMATE",
        lead: "HELP.PAY_ESTIMATE_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "stated-pay",
        slug: { en: "pay-in-job-ads", de: "gehalt-in-stellenanzeigen" },
        title: "HELP.STATED_PAY",
        lead: "HELP.STATED_PAY_LEAD",
        updated: "2026-12-27",
      },
    ],
  },
  {
    title: "HELP.JOBS",
    icon: "icon-[lucide--briefcase]",
    pages: [
      {
        id: "sources",
        slug: { en: "where-jobs-come-from", de: "woher-die-jobs-kommen" },
        title: "HELP.SOURCES",
        lead: "HELP.SOURCES_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "search",
        slug: { en: "search-and-order", de: "suche-und-reihenfolge" },
        title: "HELP.SEARCH_ORDER",
        lead: "HELP.SEARCH_ORDER_LEAD",
        updated: "2026-12-27",
      },
    ],
  },
  {
    title: "HELP.AGENT",
    icon: "icon-[lucide--bot]",
    pages: [
      {
        id: "install-agent",
        slug: { en: "install-the-agent", de: "agent-installieren" },
        title: "HELP.INSTALL",
        lead: "HELP.INSTALL_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "first-application",
        slug: { en: "first-application", de: "erste-bewerbung" },
        title: "HELP.FIRST_APPLICATION",
        lead: "HELP.FIRST_APPLICATION_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "assistants",
        slug: { en: "connect-your-assistant", de: "assistenten-verbinden" },
        title: "HELP.ASSISTANTS",
        lead: "HELP.ASSISTANTS_LEAD",
        updated: "2026-12-28",
      },
      {
        id: "daily-run",
        slug: { en: "daily-run", de: "taeglicher-lauf" },
        title: "HELP.DAILY",
        lead: "HELP.DAILY_LEAD",
        updated: "2026-12-28",
      },
      {
        id: "agent-limits",
        slug: { en: "what-the-agent-may-do", de: "was-der-agent-darf" },
        title: "HELP.LIMITS",
        lead: "HELP.LIMITS_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "troubleshooting",
        slug: { en: "when-something-fails", de: "wenn-etwas-nicht-klappt" },
        title: "HELP.TROUBLE",
        lead: "HELP.TROUBLE_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "agent-reference",
        slug: { en: "commands-and-tools", de: "befehle-und-werkzeuge" },
        title: "HELP.REFERENCE",
        lead: "HELP.REFERENCE_LEAD",
        updated: "2026-12-28",
      },
    ],
  },
  {
    title: "HELP.APPLYING",
    icon: "icon-[lucide--send]",
    pages: [
      {
        id: "ai-applications",
        slug: { en: "applying-with-ai", de: "bewerben-mit-ki" },
        title: "HELP.AI",
        lead: "HELP.AI_LEAD",
        updated: "2026-12-27",
      },
      {
        id: "tracker",
        slug: { en: "application-tracker", de: "bewerbungen-verfolgen" },
        title: "HELP.TRACKER",
        lead: "HELP.TRACKER_LEAD",
        updated: "2026-12-27",
      },
    ],
  },
];

export const HELP_PAGES: HelpPage[] = HELP_SECTIONS.flatMap((s) => s.pages);

export function helpPageById(id: string) {
  const page = HELP_PAGES.find((entry) => entry.id === id);
  if (!page) throw new Error(`no help page ${id}`);
  return page;
}

export const helpPage = (slug: string, locale: Locale) =>
  HELP_PAGES.find((page) => page.slug[locale] === slug);
