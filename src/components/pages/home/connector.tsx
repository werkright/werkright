/** The dotted line that links the results title to the stats, drawn where Jobright uses an image. */
export function Connector() {
  return (
    <div
      class="pointer-events-none absolute top-0 right-0 hidden h-74 w-27 lg:block"
      aria-hidden="true"
    >
      <span class="absolute top-[143px] left-1 size-2 rounded-full bg-foreground" />
      <span class="absolute top-[146px] left-3 w-[51px] border-t-2 border-dotted border-foreground" />
      <span class="absolute top-[38px] left-[63px] h-6 w-10 rounded-tl-3xl border-t-2 border-l-2 border-dotted border-foreground" />
      <span class="absolute top-[62px] bottom-0 left-[63px] border-l-2 border-dotted border-foreground" />
      <span class="absolute top-[30px] right-0 icon-[lucide--chevron-right] size-4" />
    </div>
  );
}
