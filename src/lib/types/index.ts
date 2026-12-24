import type { StaticPathname } from "@/i18n/routing";
import type { MessageKey } from "@/i18n";
import type { THEMES } from "@/lib/config/constants";

export type Theme = (typeof THEMES)[number];

export type NavItem = {
  icon: string;
  key: MessageKey;
  path: StaticPathname;
};

/** One heading and its text on a legal page. Bodies may hold line breaks. */
export type LegalSection = {
  title: MessageKey;
  body: MessageKey;
  link?: { key: MessageKey; path: StaticPathname };
};
