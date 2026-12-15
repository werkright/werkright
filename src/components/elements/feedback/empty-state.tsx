export function EmptyState(props: {
  icon: string;
  title: string;
  text: string;
  action: { href: string; label: string };
}) {
  return (
    <div class="mx-auto my-16 flex max-w-md flex-col items-center gap-3 rounded-2xl bg-card p-10 text-center ring-1 ring-foreground/10">
      <div class="mb-2 grid size-16 place-items-center rounded-2xl bg-brand/15">
        <span class={[props.icon, "size-8"]} aria-hidden="true" />
      </div>
      <p class="font-semibold">{props.title}</p>
      <p class="text-sm text-muted-foreground">{props.text}</p>
      <a
        href={props.action.href}
        class="mt-3 inline-flex h-10 items-center rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground hover:bg-primary/80"
      >
        {props.action.label}
      </a>
    </div>
  );
}
