import {
  ApplicationStatus,
  EventKind,
  type Application,
  type ApplicationDetail,
  type Direction,
} from "@/openapi";
import { today } from "@/lib/utils/format";

const OPEN: ApplicationStatus[] = [
  ApplicationStatus.received,
  ApplicationStatus.applied,
  ApplicationStatus.in_contact,
  ApplicationStatus.interviewing,
  ApplicationStatus.offer,
];

export const isOpen = (status: ApplicationStatus) => OPEN.includes(status);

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
