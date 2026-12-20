import { For, Show } from "solid-js";
import type { MailJob, SavedSearchNews } from "@/openapi";

/** One saved search's news in the mail: its label and count, the newest jobs, a link to the whole list. */
export type SavedSearchSection = Omit<SavedSearchNews, "jobs"> & {
  heading: string;
  listUrl: string;
  listLabel: string;
  jobs: (MailJob & { url: string })[];
};

/** The saved search mail, inline styles only since mail clients drop style sheets. */
export function SavedSearchTemplate(props: {
  app: string;
  sections: SavedSearchSection[];
  footer: string;
}) {
  return (
    <div style="font-family:Arial,Helvetica,sans-serif;color:#18181b;max-width:560px;margin:0 auto;padding:24px">
      <p style="font-size:20px;font-weight:700;margin:0 0 24px">{props.app}</p>
      <For each={props.sections}>
        {(s) => (
          <div style="margin:0 0 28px">
            <p style="font-size:16px;font-weight:700;margin:0 0 12px">
              {s.heading}
            </p>
            <For each={s.jobs}>
              {(job) => (
                <p style="margin:0 0 10px">
                  <a
                    href={job.url}
                    style="color:#047857;font-weight:600;text-decoration:none"
                  >
                    {job.title}
                  </a>
                  <Show when={job.company}>
                    {(company) => (
                      <span style="color:#71717a"> ({company()})</span>
                    )}
                  </Show>
                </p>
              )}
            </For>
            <a href={s.listUrl} style="color:#047857">
              {s.listLabel}
            </a>
          </div>
        )}
      </For>
      <p style="font-size:12px;color:#71717a;margin:32px 0 0">{props.footer}</p>
    </div>
  );
}
