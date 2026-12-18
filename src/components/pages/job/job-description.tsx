import { For, Match, Show, Switch } from "solid-js";
import { useT } from "@/i18n";
import { SOURCE_LICENCES } from "@/lib/config/constants";
import {
  parseDescription,
  type Block,
  type Span,
} from "@/lib/utils/description";
import type { JobDetail } from "@/openapi";

function Spans(props: { spans: Span[] }) {
  return (
    <For each={props.spans}>
      {(span) => (
        <Show when={span.bold} fallback={span.text}>
          <strong class="font-semibold">{span.text}</strong>
        </Show>
      )}
    </For>
  );
}

function DescriptionBlock(props: { block: Block }) {
  return (
    <Switch>
      <Match when={props.block.kind === "heading" && props.block}>
        {(block) => (
          <h4 class="pt-2 text-base/6 font-semibold">
            <Spans spans={block().spans} />
          </h4>
        )}
      </Match>
      <Match when={props.block.kind === "list" && props.block}>
        {(block) => (
          <ul
            class={[
              "space-y-1 pl-5",
              block().ordered ? "list-decimal" : "list-disc",
            ]}
          >
            <For each={block().items}>
              {(item) => (
                <li
                  style={{ "margin-inline-start": `${item.depth * 1.25}rem` }}
                >
                  <Spans spans={item.spans} />
                </li>
              )}
            </For>
          </ul>
        )}
      </Match>
      <Match when={props.block.kind === "paragraph" && props.block}>
        {(block) => (
          <p>
            <For each={block().lines}>
              {(line, i) => (
                <>
                  <Show when={i() > 0}>
                    <br />
                  </Show>
                  <Spans spans={line} />
                </>
              )}
            </For>
          </p>
        )}
      </Match>
    </Switch>
  );
}

/** Jobright's section heading with its colored 32px icon, then the posting's own text with its headings and lists. */
export function JobDescription(props: { job: JobDetail }) {
  const t = useT();
  return (
    <section>
      <h3 class="mb-3 flex items-center gap-2 text-xl/8 font-bold">
        <span class="grid size-8 place-items-center rounded-lg bg-brand/25">
          <span class="icon-[lucide--file-text] size-5" aria-hidden="true" />
        </span>
        {t("DETAIL.DESCRIPTION")}
      </h3>
      <Show
        when={props.job.description}
        fallback={
          <p class="text-sm text-muted-foreground">
            {t("DETAIL.NO_DESCRIPTION")}
          </p>
        }
      >
        {(text) => (
          <div class="space-y-3 text-sm/5.25">
            <For each={parseDescription(text())}>
              {(block) => <DescriptionBlock block={block} />}
            </For>
          </div>
        )}
      </Show>
      <Show when={SOURCE_LICENCES[props.job.source]}>
        {(key) => <p class="mt-6 text-xs text-muted-foreground">{t(key())}</p>}
      </Show>
    </section>
  );
}
