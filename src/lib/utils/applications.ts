import { ApplicationStatus, type Application } from "@/openapi/model";

const today = () => new Date().toISOString().slice(0, 10);
const isOpen = (status: ApplicationStatus) =>
  status === ApplicationStatus.applied ||
  status === ApplicationStatus.interviewing;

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
        a.job.title,
        a.job.company ?? "",
        statusLabel(a.status),
        a.applied_at,
        a.follow_up ?? "",
        a.note,
        a.job.url,
      ]
        .map(cell)
        .join(","),
    )
    .join("\n");
}
