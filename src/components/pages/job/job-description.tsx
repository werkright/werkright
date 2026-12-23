import { createSignal, Show } from "solid-js";
import { useLocale, useT } from "@/i18n";
import { SOURCE_LICENCES } from "@/lib/config/constants";
import { sourceName } from "@/lib/utils/format";
import { markdownHtml } from "@/lib/utils/markdown";
import type { JobDetail, Translation } from "@/openapi";

// Every heading level looks the same and sits below the section's own, links open the way the apply button does.
const html = (text: string) =>
  markdownHtml(text)
    .replace(
      /(<\/?h)([1-6])(?=>)/g,
      (_, tag: string, level: string) =>
        `${tag}${Math.min(Number(level) + 1, 6)}`,
    )
    .replaceAll("<a href=", '<a target="_blank" rel="noopener nofollow" href=');

// Line breaks inside a paragraph stay, plain text sources carry their structure in them.
const PROSE =
  "max-w-3xl space-y-3 text-sm/5.25 wrap-anywhere [&_a]:underline [&_a]:underline-offset-2 [&>hr:first-child]:hidden [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:pt-2 [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:text-base/6 [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:whitespace-pre-line [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5";

/** Jobright's section heading with its colored 32px icon, then the posting's own text with its headings and lists. */
export function JobDescription(props: {
  job: JobDetail;
  translation: Translation | null | undefined;
}) {
  const t = useT();
  const locale = useLocale();
  const [original, setOriginal] = createSignal(false);
  const translated = () => props.translation?.description;
  const body = () =>
    (original() ? undefined : translated()) ?? props.job.description;
  const lang = () =>
    translated() && !original() ? "en" : (props.job.language ?? undefined);
  return (
    <section>
      <h2 class="mb-3 flex items-center gap-2 text-xl/8 font-bold">
        <span class="grid size-8 place-items-center rounded-lg bg-brand/25">
          <span class="icon-[lucide--file-text] size-5" aria-hidden="true" />
        </span>
        {t("DETAIL.DESCRIPTION")}
      </h2>
      <Show when={translated()}>
        <p class="mb-3 flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          <span class="icon-[lucide--languages] size-3.5" aria-hidden="true" />
          {original()
            ? t("DETAIL.ORIGINAL_SHOWN")
            : t("DETAIL.MACHINE_TRANSLATED")}
          <button
            type="button"
            class="font-medium text-foreground underline underline-offset-2"
            onClick={() => setOriginal((v) => !v)}
          >
            {original()
              ? t("DETAIL.SHOW_TRANSLATION")
              : t("DETAIL.SHOW_ORIGINAL")}
          </button>
        </p>
      </Show>
      <Show
        when={
          locale() === "en" &&
          props.job.language === "de" &&
          props.translation === null
        }
      >
        <p class="mb-3 text-xs text-muted-foreground">
          {t("DETAIL.ORIGINAL_ONLY")}
        </p>
      </Show>
      <Show
        when={body()}
        fallback={
          <p class="text-sm text-muted-foreground">
            {t("DETAIL.NO_DESCRIPTION")}
          </p>
        }
      >
        {(text) => (
          <div
            lang={lang()}
            class={PROSE}
            // oxlint-disable-next-line solid/no-innerhtml -- micromark escapes the raw html of the source text
            innerHTML={html(text())}
          />
        )}
      </Show>
      <Show when={/(\.{3}|…)\s*$/.test(body() ?? "")}>
        <a
          href={props.job.url}
          target="_blank"
          rel="noopener"
          class="mt-3 block text-sm text-muted-foreground underline underline-offset-2"
        >
          {t("DETAIL.EXCERPT", { source: sourceName(props.job.source, t) })}
        </a>
      </Show>
      <Show when={SOURCE_LICENCES[props.job.source]}>
        {(key) => <p class="mt-6 text-xs text-muted-foreground">{t(key())}</p>}
      </Show>
    </section>
  );
}
