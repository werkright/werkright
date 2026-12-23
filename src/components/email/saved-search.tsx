import { For, Show } from "solid-js";
import * as v from "valibot";
import {
  Body,
  Container,
  Head,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@werkright/solid-email";
import { LOCALES } from "@/i18n";
import { localizedHref, readSearch, searches } from "@/i18n/routing";
import type { RenderedMail, SavedSearchMail } from "@/openapi";
import { mailContext, renderMail } from "@/server/email";
import { jobParam } from "@/lib/utils/slug";

export const SavedSearchInput = v.object({
  kind: v.literal("saved_search"),
  locale: v.picklist(LOCALES),
  searches: v.array(
    v.object({
      label: v.string(),
      path: v.picklist(["/jobs", "/freelance"]),
      query: v.string(),
      total: v.number(),
      capped: v.boolean(),
      jobs: v.array(
        v.object({
          id: v.number(),
          title: v.string(),
          company: v.nullish(v.string()),
        }),
      ),
    }),
  ),
}) satisfies v.GenericSchema<SavedSearchMail & { kind: "saved_search" }>;

/** The daily mail of a user's saved searches with new jobs. */
export async function savedSearchMail(
  mail: v.InferOutput<typeof SavedSearchInput>,
): Promise<RenderedMail> {
  const c = mailContext(mail.locale);
  const total = mail.searches.reduce((sum, s) => sum + s.total, 0);
  const subject = c.t(`MAIL.SUBJECT_${c.form(total)}`, {
    app: c.app,
    n: total.toLocaleString(c.locale),
  });
  const sections = mail.searches.map((s) => ({
    heading: c.t(`MAIL.SEARCH_${c.form(s.total)}`, {
      // Older searches without a filter were stored without a name.
      label:
        s.label ||
        c.t(
          s.path === "/freelance" ? "SEARCH.ALL_FREELANCE" : "SEARCH.ALL_JOBS",
        ),
      n: `${s.total.toLocaleString(c.locale)}${s.capped ? "+" : ""}`,
    }),
    list: c.url(
      localizedHref(c.locale, s.path, undefined, {
        ...readSearch(searches[s.path], `?${s.query}`),
        page: undefined,
      }),
    ),
    jobs: s.jobs.map((j) => ({
      ...j,
      // The search's list says whether its jobs are projects, the job page redirects one that is the other.
      url: c.url(
        localizedHref(
          c.locale,
          s.path === "/freelance" ? "/freelance/:id" : "/jobs/:id",
          { id: jobParam(j) },
        ),
      ),
    })),
  }));
  const html = await renderMail(() => (
    <Html lang={c.locale}>
      <Head />
      <Body class="bg-zinc-100 py-10 font-sans text-zinc-900">
        <Preview>{subject}</Preview>
        <Container class="max-w-140 rounded-lg bg-white">
          <Section class="border-b-4 border-brand px-10 pt-8 pb-6">
            <Text class="m-0 text-xl font-bold">{c.app}</Text>
          </Section>
          <Section class="px-10 py-8">
            <For each={sections}>
              {(s) => (
                <Section class="mb-7">
                  <Text class="mt-0 mb-3 text-base font-bold">{s.heading}</Text>
                  <For each={s.jobs}>
                    {(job) => (
                      <Text class="my-2">
                        <Link
                          href={job.url}
                          class="font-semibold text-emerald-700"
                        >
                          {job.title}
                        </Link>
                        <Show when={job.company}>
                          {(company) => (
                            <span class="text-zinc-500"> ({company()})</span>
                          )}
                        </Show>
                      </Text>
                    )}
                  </For>
                  <Link href={s.list} class="text-emerald-700 underline">
                    {c.t("MAIL.ALL")}
                  </Link>
                </Section>
              )}
            </For>
            <Hr class="my-6 border-zinc-200" />
            <Text class="m-0 text-xs text-zinc-500">
              {c.t("MAIL.FOOTER", {
                link: c.url(localizedHref(c.locale, "/saved")),
              })}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  ));
  return { subject, html };
}
