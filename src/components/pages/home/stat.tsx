/** A big number with a dotted leader to its icon and a light label under it. */
export function Stat(props: { value: string; label: string; icon: string }) {
  return (
    <div class="grid grid-cols-[auto_1fr_auto] items-center gap-x-8">
      <div class="font-display text-2xl leading-6 font-bold lg:text-[44px] lg:leading-12 lg:font-semibold">
        {props.value}
      </div>
      <div class="border-t border-dashed border-foreground lg:mr-8" />
      <span
        class={[props.icon, "size-6 self-start lg:size-10"]}
        aria-hidden="true"
      />
      <div class="col-span-3 text-[13px] leading-4 lg:text-base lg:leading-5 lg:font-light">
        {props.label}
      </div>
    </div>
  );
}
