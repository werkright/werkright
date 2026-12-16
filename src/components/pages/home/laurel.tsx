/** One of Jobright's laurel badges, 144 by 40 on desktop. */
export function Laurel(props: { top: string; main: string }) {
  return (
    <div class="flex h-7.5 min-w-26.5 items-center justify-between gap-0.5 lg:h-10 lg:min-w-36 lg:gap-1">
      <span
        class="icon-[lucide--wheat] size-5 shrink-0 -scale-x-100 -rotate-12 lg:size-8"
        aria-hidden="true"
      />
      <div class="min-w-0 text-center leading-none">
        <div class="text-[8px] font-medium whitespace-nowrap lg:text-[11px]">
          {props.top}
        </div>
        <div class="mt-0.5 text-[11px] font-extrabold whitespace-nowrap lg:text-base">
          {props.main}
        </div>
      </div>
      <span
        class="icon-[lucide--wheat] size-5 shrink-0 rotate-12 lg:size-8"
        aria-hidden="true"
      />
    </div>
  );
}
