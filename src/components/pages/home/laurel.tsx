export function Laurel(props: { top: string; main: string }) {
  return (
    <div class="flex items-center gap-1">
      <span
        class="icon-[lucide--wheat] size-9 -scale-x-100 -rotate-12"
        aria-hidden="true"
      />
      <div class="text-center leading-tight">
        <div class="text-[11px] font-semibold">{props.top}</div>
        <div class="text-base font-extrabold">{props.main}</div>
      </div>
      <span class="icon-[lucide--wheat] size-9 rotate-12" aria-hidden="true" />
    </div>
  );
}
