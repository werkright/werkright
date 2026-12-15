import type { ApplicationStatus } from "../../openapi/model";
import type { Application } from "../types";

const today = () => new Date().toISOString().slice(0, 10);
const isOpen = (status: ApplicationStatus) =>
  status === "applied" || status === "interviewing";

/** An open application whose follow up date has come. */
export const isOverdue = (a: Application) =>
  isOpen(a.status) && a.followUp !== "" && a.followUp <= today();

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
        a.appliedAt,
        a.followUp,
        a.note,
        a.job.url,
      ]
        .map(cell)
        .join(","),
    )
    .join("\n");
}
