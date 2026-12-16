import { cx, type ClassValue } from "@/lib/utils/cn";

type Variants = Record<string, Record<string, ClassValue>>;
type Key<T> = T extends "true" | "false" ? boolean : T;

type Selection<V extends Variants> = {
  [K in keyof V]?: Key<keyof V[K] & string> | null;
};

/** The subset of class-variance-authority shadcn uses: base classes, variants and their defaults. */
export function cva<V extends Variants>(
  base: ClassValue,
  config?: { variants?: V; defaultVariants?: Selection<V> },
) {
  return (selection?: Selection<V> & { class?: ClassValue }) =>
    cx(
      base,
      Object.entries(config?.variants ?? {}).map(([name, options]) => {
        const picked = selection?.[name] ?? config?.defaultVariants?.[name];
        return picked == null ? null : options[String(picked)];
      }),
      selection?.class,
    );
}

/** The variant props of a cva function, like class-variance-authority's VariantProps. */
export type VariantProps<F> = F extends (props?: infer P) => string
  ? Omit<NonNullable<P>, "class">
  : never;
