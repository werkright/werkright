import {
  ApplicationStatus,
  EventKind,
  type Application,
  type ApplicationDetail,
  type Direction,
} from "@/openapi";
import { BOARDS, type ApplicationGroupId } from "@/lib/config/constants";
import { dayOf, today } from "@/lib/utils/format";

const OPEN: ApplicationStatus[] = [
  ApplicationStatus.received,
  ApplicationStatus.applied,
  ApplicationStatus.in_contact,
  ApplicationStatus.interviewing,
  ApplicationStatus.offer,
];

/** What an application's tile shows, the company's logo, else that of its job or of the board that listed it. */
export function applicationLogo(a: Application) {
  const board = BOARDS.find((name) => name === a.source);
  const source = a.job?.source ?? board;
  if (!a.logo && !source) return undefined;
  return { source: source ?? "career-pages", logo: a.logo };
}

export const isOpen = (status: ApplicationStatus) => OPEN.includes(status);

/** Three weeks without a word, employers who answer mostly do so before. */
const QUIET_DAYS = 21;

/** Whole days since the application last moved. */
export const daysQuiet = (a: ApplicationDetail) =>
  dayOf(Temporal.Instant.fromEpochMilliseconds(movedAt(a)).toString()).until(
    Temporal.Now.plainDateISO(),
  ).days;

/** Where an application stands on the tracker page. */
export function groupOf(a: ApplicationDetail): ApplicationGroupId {
  if (a.status === ApplicationStatus.draft || isOverdue(a)) return "now";
  if (!isOpen(a.status)) return "closed";
  if (
    a.status === ApplicationStatus.received ||
    a.status === ApplicationStatus.offer
  )
    return "now";
  if (a.status !== ApplicationStatus.applied) return "active";
  return a.follow_up || daysQuiet(a) < QUIET_DAYS ? "waiting" : "quiet";
}

/** An open application whose follow up date has come. */
export const isOverdue = (a: Application) =>
  isOpen(a.status) && !!a.follow_up && a.follow_up <= today();

/** When the application last moved, a note is no step. */
export const movedAt = (a: ApplicationDetail) =>
  Date.parse(
    a.timeline.findLast((e) => e.kind !== EventKind.note)?.at ?? a.created_at,
  );

// A spreadsheet runs a cell that starts like a formula, the quote keeps it text.
const cell = (value: string) =>
  `"${value.replace(/^[=+\-@\t\r]/, "'$&").replaceAll('"', '""')}"`;

/** A header line and one line per application, starting with the mark that makes Excel read UTF-8. */
export function applicationsCsv(
  applications: Application[],
  header: string[],
  separator: string,
  label: {
    status: (status: ApplicationStatus) => string;
    direction: (direction: Direction) => string;
    source: (source: string) => string;
  },
): string {
  const lines = applications.map((a) => [
    a.title,
    a.company ?? "",
    label.direction(a.direction),
    label.status(a.status),
    a.applied_at ?? "",
    a.follow_up ?? "",
    a.location ?? "",
    a.pay_text ?? "",
    label.source(a.source ?? a.job?.source ?? ""),
    a.url ?? a.job?.url ?? "",
    a.note,
  ]);
  return `\uFEFF${[header, ...lines]
    .map((line) => line.map(cell).join(separator))
    .join("\r\n")}`;
}
