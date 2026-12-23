import { useLocale } from "@/i18n";
import { formatDay } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/**
 * A date field that shows the date in the page's language. A native date input sits invisibly on top and opens the
 * browser's picker, which would otherwise show the browser's own format (US order in an English Chrome).
 */
function DateInput(props: {
  id?: string;
  /** YYYY-MM-DD, empty for none. */
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  required?: boolean;
  class?: string;
}) {
  const locale = useLocale();
  return (
    <span
      data-slot="date-input"
      class={cn(
        "relative inline-flex h-8 min-w-30 items-center gap-1.5 rounded-lg bg-card px-2.5 text-[13px] ring-1 ring-input ring-inset focus-within:ring-3 focus-within:ring-ring/50",
        props.class,
      )}
    >
      <span
        class="icon-[lucide--calendar] size-3.5 text-muted-foreground"
        aria-hidden="true"
      />
      <span class={props.value ? "" : "text-muted-foreground"}>
        {props.value ? formatDay(props.value, locale()) : props.placeholder}
      </span>
      <input
        id={props.id}
        type="date"
        required={props.required}
        value={props.value}
        class="absolute inset-0 cursor-pointer opacity-0"
        onClick={(event) => event.currentTarget.showPicker()}
        min="2000-01-01"
        onInput={(event) => {
          // A year typed digit by digit passes through 0002 and 0020.
          const input = event.currentTarget;
          if (!input.validity.badInput && !input.validity.rangeUnderflow)
            props.onChange(input.value);
        }}
      />
    </span>
  );
}

export { DateInput };
