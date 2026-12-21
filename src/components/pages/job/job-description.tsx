import { createSignal, Show } from "solid-js";
import { micromark } from "micromark";
import { useLocale, useT } from "@/i18n";
import { SOURCE_LICENCES } from "@/lib/config/constants";
import type { JobDetail } from "@/openapi";

// The posting's CommonMark as html, raw html in it escaped (micromark's default). Every heading level looks the same,
// line breaks inside a paragraph stay (plain text sources carry their structure in them).
// A gender star between letters (Kund*innen) is text, not emphasis. Plain text sources mark items with `•`, older
// text has the bullet alone on the line before its item.
const source = (text: string) =>
  text
    .replace(/(\p{L})\*(?=\p{L})/gu, "$1\\*")
    .replace(/^([ \t]*)•[ \t]*\n?[ \t]*/gm, "$1- ");

const PROSE =
  "space-y-3 text-sm/5.25 [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:pt-2 [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:text-base/6 [&_h1,&_h2,&_h3,&_h4,&_h5,&_h6]:font-semibold [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:whitespace-pre-line [&_strong]:font-semibold [&_ul]:list-disc [&_ul]:pl-5";

/** Jobright's section heading with its colored 32px icon, then the posting's own text with its headings and lists. */
export function JobDescription(props: { job: JobDetail }) {
  const t = useT();
  const locale = useLocale();
  const [original, setOriginal] = createSignal(false);
  const translated = () =>
    locale() === "en" && props.job.description_en
      ? props.job.description_en
      : undefined;
  const body = () =>
    (original() ? undefined : translated()) ?? props.job.description;
  const lang = () => (translated() && !original() ? "en" : undefined);
  return (
    <section>
      <h3 class="mb-3 flex items-center gap-2 text-xl/8 font-bold">
        <span class="grid size-8 place-items-center rounded-lg bg-brand/25">
          <span class="icon-[lucide--file-text] size-5" aria-hidden="true" />
        </span>
        {t("DETAIL.DESCRIPTION")}
      </h3>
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
            innerHTML={micromark(source(text()))}
          />
        )}
      </Show>
      <Show when={SOURCE_LICENCES[props.job.source]}>
        {(key) => <p class="mt-6 text-xs text-muted-foreground">{t(key())}</p>}
      </Show>
    </section>
  );
}
