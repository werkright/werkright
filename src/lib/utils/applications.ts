import { ApplicationStatus, type Application } from "@/openapi";
import { today } from "@/lib/utils/format";

const OPEN: ApplicationStatus[] = [
  ApplicationStatus.received,
  ApplicationStatus.applied,
  ApplicationStatus.in_contact,
  ApplicationStatus.interviewing,
  ApplicationStatus.offer,
];

const isOpen = (status: ApplicationStatus) => OPEN.includes(status);

/** An open application whose follow up date has come. */
export const isOverdue = (a: Application) =>
  isOpen(a.status) && !!a.follow_up && a.follow_up <= today();

const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;

/** One CSV line per application, the status already translated. */
export function applicationsCsv(
  applications: Application[],
  statusLabel: (status: ApplicationStatus) => string,
): string {
  return applications
    .map((a) =>
      [
        a.title,
        a.company ?? "",
        statusLabel(a.status),
        a.applied_at ?? "",
        a.follow_up ?? "",
        a.note,
        a.url ?? a.job?.url ?? "",
      ]
        .map(cell)
        .join(","),
    )
    .join("\n");
}
