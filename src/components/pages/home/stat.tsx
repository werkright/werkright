export function Stat(props: { value: string; label: string; icon: string }) {
  return (
    <div class="flex items-center gap-4">
      <div>
        <div class="font-display text-[44px] leading-none font-semibold">
          {props.value}
        </div>
        <div class="mt-1 text-base">{props.label}</div>
      </div>
      <div class="mb-6 flex-1 border-t-2 border-dotted border-foreground/60" />
      <span class={[props.icon, "size-10"]} aria-hidden="true" />
    </div>
  );
}
