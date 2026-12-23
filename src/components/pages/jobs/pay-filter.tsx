import { Errored, For, Loading, Show, createSignal } from "solid-js";
import { Caret } from "@/components/elements/feedback/caret";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Slider } from "@/components/ui/slider";
import { useLocale, useT } from "@/i18n";
import { cn } from "@/lib/utils/cn";
import { money } from "@/lib/utils/format";
import type { PayFacet } from "@/openapi";

/** The pay chip, its steps and currency come with the counts, a disabled chip holds its place until then. */
export function PayFilter(props: {
  value: number;
  facet: () => PayFacet | null | undefined;
  link: (min: number) => string;
  freelance: boolean;
}) {
  const t = useT();
  return (
    <Errored fallback={null}>
      <Loading
        fallback={
          <Button variant="chip" size="chip" disabled>
            <span class="icon-[lucide--banknote] size-3.5" aria-hidden="true" />
            {t(props.freelance ? "FILTER.ANY_RATE" : "FILTER.ANY_PAY")}
            <Caret />
          </Button>
        }
      >
        <Show when={props.facet()?.steps.length ? props.facet() : null}>
          {(facet) => (
            <PaySlider facet={facet()} value={props.value} link={props.link} />
          )}
        </Show>
      </Loading>
    </Errored>
  );
}

/** A minimum pay slider that snaps to the measured steps, the open jobs per step drawn behind it. Position 0 is any pay. */
function PaySlider(props: {
  facet: PayFacet;
  value: number;
  link: (min: number) => string;
}) {
  const t = useT();
  const locale = useLocale();
  const steps = () => props.facet.steps;
  // An amount from an older link that is no step puts the thumb on the step below it, the chip names the amount.
  const applied = () => steps().filter((s) => s.min <= props.value).length;
  const [at, setAt] = createSignal(() => applied());
  const min = (i: number) => (i === 0 ? 0 : (steps()[i - 1]?.min ?? 0));
  const label = (i: number, amount = min(i)) =>
    amount === 0
      ? t(props.facet.per_day ? "FILTER.ANY_RATE" : "FILTER.ANY_PAY")
      : t(
          props.facet.per_day ? "FILTER.RATE_AT_LEAST" : "FILTER.PAY_AT_LEAST",
          {
            amount: money(amount, props.facet.currency, locale()),
          },
        );
  // Jobs between a step and the next, the last step holds everything above it.
  const bands = () =>
    steps().map((s, i) => s.jobs - (steps()[i + 1]?.jobs ?? 0));
  const peak = () => Math.max(1, ...bands());
  const jobs = () => steps()[at() - 1]?.jobs;
  const name = () => t(props.facet.per_day ? "FILTER.RATE" : "FILTER.PAY");
  const [open, setOpen] = createSignal(false);
  return (
    <Popover open={open()} onOpenChange={(next) => setOpen(next)}>
      <PopoverTrigger
        aria-label={`${name()}: ${label(applied(), props.value)}`}
        render={(trigger) => (
          <Button
            {...trigger}
            variant={props.value > 0 ? "chip-active" : "chip"}
            size="chip"
          />
        )}
      >
        <span class="icon-[lucide--banknote] size-3.5" aria-hidden="true" />
        {label(applied(), props.value)}
        <Caret />
      </PopoverTrigger>
      <PopoverContent align="start" class="w-80">
        <PopoverTitle>{name()}</PopoverTitle>
        <div class="flex h-16 items-end gap-1" aria-hidden="true">
          <For each={bands()}>
            {(n, i) => (
              <div
                class={[
                  "flex-1 rounded-t-sm transition-colors",
                  at() > 0 && i() + 1 >= at() ? "bg-brand" : "bg-foreground/20",
                ]}
                style={{ height: `${Math.max(6, (n / peak()) * 100)}%` }}
              />
            )}
          </For>
        </div>
        <Slider
          min={0}
          max={steps().length}
          step={1}
          value={at()}
          onValueChange={(v) => setAt(v)}
          aria-label={name()}
          valueText={label}
        />
        <div class="flex items-baseline justify-between gap-2">
          <span class="font-medium tabular-nums">{label(at())}</span>
          <Show when={jobs()}>
            {(n) => (
              <span class="text-xs text-muted-foreground tabular-nums">
                {t(
                  n() === 1
                    ? props.facet.per_day
                      ? "JOBS.FREELANCE_COUNT_ONE"
                      : "JOBS.COUNT_ONE"
                    : props.facet.per_day
                      ? "JOBS.FREELANCE_COUNT_OTHER"
                      : "JOBS.COUNT_OTHER",
                  { n: n().toLocaleString(locale()) },
                )}
              </span>
            )}
          </Show>
        </div>
        <a
          href={props.link(min(at()))}
          class={cn(buttonVariants({ size: "block" }), "w-full")}
          onClick={() => setOpen(false)}
        >
          {t("FILTER.SHOW")}
        </a>
      </PopoverContent>
    </Popover>
  );
}
