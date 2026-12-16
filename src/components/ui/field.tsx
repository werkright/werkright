import type { ComponentProps, JSX } from "@solidjs/web";
import { cva, type VariantProps } from "class-variance-authority";
import { For, Show, createMemo, omit } from "solid-js";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils/cn";

type Props<T extends keyof JSX.IntrinsicElements> = Omit<
  ComponentProps<T>,
  "class"
> & { class?: string };

function FieldSet(props: Props<"fieldset">) {
  const rest = omit(props, "class");
  return (
    <fieldset
      data-slot="field-set"
      class={cn(
        "gap-6 has-[>[data-slot=checkbox-group]]:gap-3 has-[>[data-slot=radio-group]]:gap-3 flex flex-col",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldLegend(
  props: Props<"legend"> & { variant?: "legend" | "label" },
) {
  const rest = omit(props, "class", "variant");
  return (
    <legend
      data-slot="field-legend"
      data-variant={props.variant ?? "legend"}
      class={cn(
        "mb-3 font-medium data-[variant=label]:text-sm data-[variant=legend]:text-base",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldGroup(props: Props<"div">) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-group"
      class={cn(
        "gap-7 data-[slot=checkbox-group]:gap-3 *:data-[slot=field-group]:gap-4 group/field-group @container/field-group flex w-full flex-col",
        props.class,
      )}
      {...rest}
    />
  );
}

const fieldVariants = cva(
  "data-[invalid=true]:text-destructive gap-3 group/field flex w-full",
  {
    variants: {
      orientation: {
        vertical: "flex-col *:w-full [&>.sr-only]:w-auto",
        horizontal:
          "flex-row items-center has-[>[data-slot=field-content]]:items-start *:data-[slot=field-label]:flex-auto has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
        responsive:
          "flex-col *:w-full @md/field-group:flex-row @md/field-group:items-center @md/field-group:*:w-auto @md/field-group:has-[>[data-slot=field-content]]:items-start @md/field-group:*:data-[slot=field-label]:flex-auto [&>.sr-only]:w-auto @md/field-group:has-[>[data-slot=field-content]]:[&>[role=checkbox],[role=radio]]:mt-px",
      },
    },
    defaultVariants: {
      orientation: "vertical",
    },
  },
);

function Field(props: Props<"div"> & VariantProps<typeof fieldVariants>) {
  const rest = omit(props, "class", "orientation");
  return (
    <div
      role="group"
      data-slot="field"
      data-orientation={props.orientation ?? "vertical"}
      class={cn(
        fieldVariants({ orientation: props.orientation ?? "vertical" }),
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldContent(props: Props<"div">) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-content"
      class={cn(
        "gap-1 group/field-content flex flex-1 flex-col leading-snug",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldLabel(props: ComponentProps<typeof Label>) {
  const rest = omit(props, "class");
  return (
    <Label
      data-slot="field-label"
      class={cn(
        "has-data-checked:bg-primary/5 has-data-checked:border-primary/30 dark:has-data-checked:border-primary/20 dark:has-data-checked:bg-primary/10 gap-2 leading-snug group-data-[disabled=true]/field:opacity-50 has-[>[data-slot=field]]:rounded-md has-[>[data-slot=field]]:border has-[>[data-slot=field]]:not-has-[:disabled,[data-disabled]]:hover:bg-muted/50 has-[>[data-slot=field]]:has-[:focus-visible]:border-ring has-[>[data-slot=field]]:has-[:focus-visible]:ring-ring/50 has-[>[data-slot=field]]:has-[:focus-visible]:ring-3 *:data-[slot=field]:p-3 group/field-label peer/field-label flex w-fit",
        "has-[>[data-slot=field]]:w-full has-[>[data-slot=field]]:flex-col",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldTitle(props: Props<"div">) {
  const rest = omit(props, "class");
  return (
    <div
      data-slot="field-label"
      class={cn(
        "gap-2 text-sm font-medium group-data-[disabled=true]/field:opacity-50 flex w-fit items-center",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldDescription(props: Props<"p">) {
  const rest = omit(props, "class");
  return (
    <p
      data-slot="field-description"
      class={cn(
        "text-muted-foreground text-left text-sm [[data-variant=legend]+&]:-mt-1.5 leading-normal font-normal group-has-data-horizontal/field:text-balance",
        "last:mt-0 nth-last-2:-mt-1",
        "[&>a]:underline [&>a]:underline-offset-4 [&>a:hover]:text-primary",
        props.class,
      )}
      {...rest}
    />
  );
}

function FieldSeparator(props: Props<"div">) {
  const rest = omit(props, "class", "children");
  return (
    <div
      data-slot="field-separator"
      data-content={!!props.children}
      class={cn(
        "-my-2 h-5 text-sm group-data-[variant=outline]/field-group:-mb-2 relative",
        props.class,
      )}
      {...rest}
    >
      <Separator class="absolute inset-0 top-1/2" />
      <Show when={props.children}>
        <span
          class="relative mx-auto block w-fit bg-background px-2 text-muted-foreground"
          data-slot="field-separator-content"
        >
          {props.children}
        </span>
      </Show>
    </div>
  );
}

function FieldError(
  props: Props<"div"> & {
    errors?: Array<{ message?: string } | undefined>;
  },
) {
  const rest = omit(props, "class", "children", "errors");
  const content = createMemo(() => {
    if (props.children) {
      return props.children;
    }

    if (!props.errors?.length) {
      return null;
    }

    const uniqueErrors = [
      ...new Map(props.errors.map((error) => [error?.message, error])).values(),
    ];

    if (uniqueErrors?.length == 1) {
      return uniqueErrors[0]?.message;
    }

    return (
      <ul class="ml-4 flex list-disc flex-col gap-1">
        <For each={uniqueErrors}>
          {(error) => (
            <Show when={error?.message}>
              <li>{error?.message}</li>
            </Show>
          )}
        </For>
      </ul>
    );
  });

  return (
    <Show when={content()}>
      <div
        role="alert"
        data-slot="field-error"
        class={cn("text-destructive text-sm font-normal", props.class)}
        {...rest}
      >
        {content()}
      </div>
    </Show>
  );
}

export {
  Field,
  FieldLabel,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldContent,
  FieldTitle,
};
