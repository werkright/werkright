import { Card } from "@/components/ui/card";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";

/** Jobright's empty collection card, an illustration, two lines and a black pill. */
export function EmptyState(props: {
  icon: string;
  title: string;
  text: string;
  action: { href: string; label: string };
}) {
  return (
    <Card
      variant="flat"
      class="mx-auto my-auto w-full max-w-120 items-center gap-0 px-6 py-12 text-center"
    >
      <div class="mb-6 grid size-20 place-items-center rounded-3xl bg-brand/25">
        <span class={[props.icon, "size-10"]} aria-hidden="true" />
      </div>
      <p class="text-[15px] leading-5">{props.title}</p>
      <p class="text-[15px] leading-5">{props.text}</p>
      <a
        href={props.action.href}
        class={cn(buttonVariants({ size: "block" }), "mt-4")}
      >
        {props.action.label}
      </a>
    </Card>
  );
}
