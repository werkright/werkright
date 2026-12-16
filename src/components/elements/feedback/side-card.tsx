import type { ParentProps } from "solid-js";

/** Jobright's mint framed card in the right column, an icon title, then a white box. */
export function SideCard(props: ParentProps<{ icon: string; title: string }>) {
  return (
    <section class="rounded-xl bg-brand/25 p-1">
      <h2 class="flex items-center gap-1 px-2 py-3 text-[13px] leading-6 font-semibold">
        <span class={[props.icon, "size-4"]} aria-hidden="true" />
        {props.title}
      </h2>
      <div class="flex flex-col rounded-lg bg-card px-3 py-2 text-[13px] leading-5">
        {props.children}
      </div>
    </section>
  );
}
