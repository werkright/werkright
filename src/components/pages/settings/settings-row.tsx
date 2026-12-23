import { Show, type ParentProps } from "solid-js";

/** Jobright's settings row, bold label and muted line on the left, the control on the right. */
export function SettingsRow(
  props: ParentProps<{ title: string; text: string; error?: string }>,
) {
  return (
    <div class="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:gap-8">
      <div class="flex-1">
        <h3 class="text-[13px]/5 font-semibold">{props.title}</h3>
        <p class="text-[13px]/5 text-muted-foreground">{props.text}</p>
        <Show when={props.error}>
          <p role="alert" class="text-[13px]/5 text-destructive">
            {props.error}
          </p>
        </Show>
      </div>
      <div class="flex flex-wrap gap-2">{props.children}</div>
    </div>
  );
}

/** A pane heading with Jobright's divider under it. */
export function SettingsHeading(props: { title: string }) {
  return <h2 class="mb-4 border-b pb-5 text-xl/7 font-bold">{props.title}</h2>;
}
