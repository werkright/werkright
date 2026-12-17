/** The dotted line that links the results title to the stats, drawn where Jobright uses an image. */
export function Connector() {
  return (
    <div
      class="pointer-events-none absolute top-0 right-0 hidden h-74 w-27 lg:block"
      aria-hidden="true"
    >
      <span class="absolute top-35.75 left-1 size-2 rounded-full bg-foreground" />
      <span class="absolute top-36.5 left-3 w-12.75 border-t-2 border-dotted border-foreground" />
      <span class="absolute top-9.5 left-15.75 h-6 w-10 rounded-tl-3xl border-t-2 border-l-2 border-dotted border-foreground" />
      <span class="absolute top-15.5 bottom-0 left-15.75 border-l-2 border-dotted border-foreground" />
      <span class="absolute top-7.5 right-0 icon-[lucide--chevron-right] size-4" />
    </div>
  );
}
