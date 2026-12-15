import type { ParentProps } from "solid-js";

export function SettingsSection(
  props: ParentProps<{ title: string; text: string }>,
) {
  return (
    <section class="flex flex-col gap-4 rounded-2xl bg-card p-6 ring-1 ring-foreground/10 sm:flex-row sm:items-center">
      <div class="flex-1">
        <h2 class="text-[13px] font-semibold">{props.title}</h2>
        <p class="text-sm text-muted-foreground">{props.text}</p>
      </div>
      <div class="flex flex-wrap gap-2">{props.children}</div>
    </section>
  );
}
