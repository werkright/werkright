import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
export function EmptyState(props: {
  icon: string;
  title: string;
  text: string;
  action: { href: string; label: string };
}) {
  return (
    <Card class="mx-auto my-16 max-w-md items-center gap-3 p-10 text-center">
      <div class="mb-2 grid size-16 place-items-center rounded-2xl bg-brand/15">
        <span class={[props.icon, "size-8"]} aria-hidden="true" />
      </div>
      <p class="font-semibold">{props.title}</p>
      <p class="text-sm text-muted-foreground">{props.text}</p>
      <a
        href={props.action.href}
        class={cn(buttonVariants({ size: "pill-sm" }), "mt-3")}
      >
        {props.action.label}
      </a>
    </Card>
  );
}
