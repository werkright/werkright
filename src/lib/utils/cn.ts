export type ClassValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | ClassValue[]
  | Record<string, unknown>;

function flatten(value: ClassValue, out: string[]) {
  if (!value || value === true) return;
  if (typeof value === "string" || typeof value === "number") {
    out.push(String(value));
  } else if (Array.isArray(value)) {
    for (const v of value) flatten(v, out);
  } else {
    for (const [name, on] of Object.entries(value)) if (on) out.push(name);
  }
}

/** clsx: strings, arrays and `{ class: condition }` objects joined into one class string. */
export function cx(...inputs: ClassValue[]) {
  const out: string[] = [];
  flatten(inputs, out);
  return out.join(" ");
}

const SIZE =
  /^(xs|sm|base|md|lg|xl|\d?xl|\d+(\.\d+)?|px|full|auto|screen|svh|lvh|dvh|min|max|fit|none|\d+\/\d+|\[(length|percentage|number):.+\]|\[[\d.]+(px|rem|em|%|vh|vw|ch|ex)?\]|\(--.+\)|\[calc\(.+\)\]|\[min\(.+\)\]|\[max\(.+\)\]|\[--.+\]|\[var\(.+\)\])$/;
const TEXT_SIZE =
  /^(xs|sm|base|lg|xl|\d?xl|\[(length:)?[\d.]+(px|rem|em)\]|\(length:.+\))$/;
const BORDER_WIDTH = /^(\d+|\[[\d.]+px\]|\(length:.+\))?$/;
const SHADOW_SIZE = /^(2xs|xs|sm|md|lg|xl|2xl|none|inner|\[.+\])?$/;
const FONT_WEIGHT =
  /^(thin|extralight|light|normal|medium|semibold|bold|extrabold|black|\[\d+\]|\(number:.+\))$/;
const ALIGN = /^(left|center|right|justify|start|end)$/;

type Rule = [group: string, test: (value: string) => boolean];
const is = (re: RegExp) => (v: string) => re.test(v);
// A bare prefix such as `inset` or `fill` is not a utility, only the groups below that allow it accept "".
const any = (v: string) => v !== "";
const optional = () => true;

/** Utility prefix to the rules that sort its value into a group, first match wins. */
const RULES: Record<string, Rule[]> = {
  text: [
    ["text-align", is(ALIGN)],
    ["text-wrap", is(/^(wrap|nowrap|balance|pretty)$/)],
    ["text-overflow", is(/^(ellipsis|clip)$/)],
    // `text-xl/8` is a font size with its line height.
    ["font-size", (v) => TEXT_SIZE.test(v.replace(/\/[^/\]]+$/, ""))],
    ["text-color", any],
  ],
  bg: [
    ["bg-clip", (v) => v.startsWith("clip-")],
    ["bg-origin", (v) => v.startsWith("origin-")],
    ["bg-image", (v) => /^(none|linear-|radial-|conic-|gradient-)/.test(v)],
    ["bg-size", is(/^(auto|cover|contain)$/)],
    ["bg-repeat", (v) => v.startsWith("repeat") || v === "no-repeat"],
    ["bg-color", any],
  ],
  border: [
    ["border-style", is(/^(solid|dashed|dotted|double|hidden|none)$/)],
    ["border-w", is(BORDER_WIDTH)],
    ["border-color", any],
  ],
  ring: [
    ["ring-inset", (v) => v === "inset"],
    ["ring-w", is(BORDER_WIDTH)],
    ["ring-color", any],
  ],
  outline: [
    ["outline-style", is(/^(none|hidden|solid|dashed|dotted|double)$/)],
    ["outline-offset", (v) => v.startsWith("offset-")],
    ["outline-w", is(BORDER_WIDTH)],
    ["outline-color", any],
  ],
  shadow: [
    ["shadow", is(SHADOW_SIZE)],
    ["shadow-color", any],
  ],
  font: [
    ["font-weight", is(FONT_WEIGHT)],
    ["font-family", any],
  ],
  rounded: [["rounded", optional]],
  leading: [["leading", any]],
  tracking: [["tracking", any]],
  opacity: [["opacity", any]],
  z: [["z", any]],
  size: [["size", is(SIZE)]],
  w: [["w", is(SIZE)]],
  h: [["h", is(SIZE)]],
  gap: [["gap", any]],
  inset: [["inset", any]],
  top: [["top", any]],
  right: [["right", any]],
  bottom: [["bottom", any]],
  left: [["left", any]],
  items: [["align-items", any]],
  justify: [
    ["justify-self", (v) => v.startsWith("self-")],
    ["justify-items", (v) => v.startsWith("items-")],
    ["justify-content", any],
  ],
  self: [["align-self", any]],
  content: [["align-content", any]],
  place: [
    ["place-items", (v) => v.startsWith("items-")],
    ["place-self", (v) => v.startsWith("self-")],
    ["place-content", (v) => v.startsWith("content-")],
  ],
  overflow: [["overflow", any]],
  "overflow-x": [["overflow-x", any]],
  "overflow-y": [["overflow-y", any]],
  whitespace: [["whitespace", any]],
  cursor: [["cursor", any]],
  select: [["select", is(/^(none|text|all|auto)$/)]],
  order: [["order", any]],
  duration: [["duration", any]],
  ease: [["ease", any]],
  delay: [["delay", any]],
  animate: [["animate", any]],
  transition: [["transition", optional]],
  grow: [["grow", optional]],
  shrink: [["shrink", optional]],
  basis: [["basis", any]],
  aspect: [["aspect", any]],
  object: [["object", any]],
  decoration: [["decoration", any]],
  origin: [["origin", any]],
  scale: [["scale", any]],
  rotate: [["rotate", any]],
  translate: [["translate", any]],
  "translate-x": [["translate-x", any]],
  "translate-y": [["translate-y", any]],
  "underline-offset": [["underline-offset", any]],
  "pointer-events": [["pointer-events", any]],
  "grid-cols": [["grid-cols", any]],
  "grid-rows": [["grid-rows", any]],
  "grid-flow": [["grid-flow", any]],
  "col-span": [["col-span", any]],
  "row-span": [["row-span", any]],
  "col-start": [["col-start", any]],
  "col-end": [["col-end", any]],
  "row-start": [["row-start", any]],
  "row-end": [["row-end", any]],
  "line-clamp": [["line-clamp", any]],
  "field-sizing": [["field-sizing", any]],
  "max-w": [["max-w", any]],
  "max-h": [["max-h", any]],
  "min-w": [["min-w", any]],
  "min-h": [["min-h", any]],
  "gap-x": [["gap-x", any]],
  "gap-y": [["gap-y", any]],
  "inset-x": [["inset-x", any]],
  "inset-y": [["inset-y", any]],
  "space-x": [["space-x", any]],
  "space-y": [["space-y", any]],
  from: [["gradient-from", any]],
  via: [["gradient-via", any]],
  to: [["gradient-to", any]],
  fill: [["fill", any]],
  stroke: [["stroke", any]],
  blur: [["blur", optional]],
  "backdrop-blur": [["backdrop-blur", any]],
  "scroll-m": [["scroll-m", any]],
  "scroll-p": [["scroll-p", any]],
};
for (const side of ["", "x", "y", "t", "r", "b", "l", "s", "e"]) {
  RULES[`p${side}`] = [[`p${side}`, any]];
  RULES[`m${side}`] = [[`m${side}`, any]];
}
for (const corner of [
  "t",
  "r",
  "b",
  "l",
  "s",
  "e",
  "tl",
  "tr",
  "br",
  "bl",
  "ss",
  "se",
  "ee",
  "es",
]) {
  RULES[`rounded-${corner}`] = [[`rounded-${corner}`, any]];
}
for (const side of ["x", "y", "t", "r", "b", "l", "s", "e"]) {
  RULES[`border-${side}`] = [
    [`border-w-${side}`, is(BORDER_WIDTH)],
    [`border-color-${side}`, any],
  ];
}

/** Utilities without a value, each its own group. */
const KEYWORDS: Record<string, string> = {};
for (const [group, words] of Object.entries({
  display:
    "block inline-block inline flex inline-flex grid inline-grid contents table table-row table-cell flow-root list-item hidden",
  position: "static fixed absolute relative sticky",
  "flex-direction": "flex-row flex-row-reverse flex-col flex-col-reverse",
  "flex-wrap": "flex-wrap flex-wrap-reverse flex-nowrap",
  flex: "flex-1 flex-auto flex-initial flex-none",
  "text-transform": "uppercase lowercase capitalize normal-case",
  "text-decoration": "underline overline line-through no-underline",
  "font-style": "italic not-italic",
  visibility: "visible invisible collapse",
  "sr-only": "sr-only not-sr-only",
  isolation: "isolate isolation-auto",
  "box-sizing": "box-border box-content",
  "font-smoothing": "antialiased subpixel-antialiased",
  "tabular-nums": "tabular-nums proportional-nums",
})) {
  for (const word of words.split(" ")) KEYWORDS[word] = group;
}

/** Groups that set a property of another group, so they override it: `p-2` beats an earlier `px-3`. */
const OVERRIDES: Record<string, string[]> = {
  p: ["px", "py", "pt", "pr", "pb", "pl", "ps", "pe"],
  px: ["pr", "pl", "ps", "pe"],
  py: ["pt", "pb"],
  m: ["mx", "my", "mt", "mr", "mb", "ml", "ms", "me"],
  mx: ["mr", "ml", "ms", "me"],
  my: ["mt", "mb"],
  size: ["w", "h"],
  inset: ["inset-x", "inset-y", "top", "right", "bottom", "left"],
  "inset-x": ["right", "left"],
  "inset-y": ["top", "bottom"],
  gap: ["gap-x", "gap-y"],
  rounded: [
    "rounded-t",
    "rounded-r",
    "rounded-b",
    "rounded-l",
    "rounded-s",
    "rounded-e",
    "rounded-tl",
    "rounded-tr",
    "rounded-br",
    "rounded-bl",
    "rounded-ss",
    "rounded-se",
    "rounded-ee",
    "rounded-es",
  ],
  "rounded-t": ["rounded-tl", "rounded-tr"],
  "rounded-r": ["rounded-tr", "rounded-br"],
  "rounded-b": ["rounded-br", "rounded-bl"],
  "rounded-l": ["rounded-tl", "rounded-bl"],
  "border-w": [
    "border-w-x",
    "border-w-y",
    "border-w-t",
    "border-w-r",
    "border-w-b",
    "border-w-l",
    "border-w-s",
    "border-w-e",
  ],
  "border-w-x": ["border-w-r", "border-w-l"],
  "border-w-y": ["border-w-t", "border-w-b"],
  "border-color": [
    "border-color-x",
    "border-color-y",
    "border-color-t",
    "border-color-r",
    "border-color-b",
    "border-color-l",
  ],
  "font-size": ["leading"],
  overflow: ["overflow-x", "overflow-y"],
  truncate: [
    "overflow",
    "overflow-x",
    "overflow-y",
    "text-overflow",
    "whitespace",
  ],
  "line-clamp": ["display", "overflow"],
  flex: ["grow", "shrink", "basis"],
  "place-items": ["align-items", "justify-items"],
  "place-self": ["align-self", "justify-self"],
  "place-content": ["align-content", "justify-content"],
};

/** The group of one utility (no variants), null when it is not known, such keep every copy. */
function groupOf(utility: string): string | null {
  if (utility.startsWith("[") && utility.includes(":"))
    return `[${utility.slice(1, utility.indexOf(":"))}]`;
  if (utility === "truncate") return "truncate";
  if (utility.startsWith("@container")) return "container-type";
  const keyword = KEYWORDS[utility];
  if (keyword) return keyword;
  const bare = utility.startsWith("-") ? utility.slice(1) : utility;
  // Longest prefix first, so `max-w-xl` is not read as `max` and `border-t-2` not as `border`.
  for (let end = bare.length; end > 0; end = bare.lastIndexOf("-", end - 1)) {
    const prefix = bare.slice(0, end);
    const rules = RULES[prefix];
    if (!rules) continue;
    const value = end === bare.length ? "" : bare.slice(end + 1);
    for (const [group, test] of rules) if (test(value)) return group;
    return null;
  }
  return null;
}

// Variants that target a different element, so their position in the chain changes what the class styles.
const POSITIONAL = new Set(
  "* ** after backdrop before details-content file first-letter first-line marker placeholder selection".split(
    " ",
  ),
);

/** `hover:md:x` and `md:hover:x` are the same slot, but arbitrary and positional variants keep their place. */
function sortVariants(variants: string[]) {
  const out: string[] = [];
  let run: string[] = [];
  for (const variant of variants) {
    if (variant.startsWith("[") || POSITIONAL.has(variant)) {
      out.push(...run.toSorted(), variant);
      run = [];
    } else run.push(variant);
  }
  return [...out, ...run.toSorted()];
}

/** Splits `md:hover:!px-2` into its variants and the utility, brackets and parens kept whole. */
function parse(token: string) {
  let depth = 0;
  let start = 0;
  const variants: string[] = [];
  for (let i = 0; i < token.length; i++) {
    const c = token[i];
    if (c === "[" || c === "(") depth++;
    else if (c === "]" || c === ")") depth--;
    else if (c === ":" && depth === 0) {
      variants.push(token.slice(start, i));
      start = i + 1;
    }
  }
  let utility = token.slice(start);
  const important = utility.startsWith("!") || utility.endsWith("!");
  if (important) utility = utility.replace(/^!|!$/g, "");
  const key = `${sortVariants(variants).join(":")}:${important ? "!" : ""}`;
  return { key, utility };
}

/** Later classes win over earlier ones of the same group and variants, like tailwind-merge. */
function merge(classes: string) {
  const taken = new Set<string>();
  const kept: string[] = [];
  const tokens = classes.split(/\s+/).filter(Boolean);
  for (let i = tokens.length - 1; i >= 0; i--) {
    const token = tokens[i] ?? "";
    const { key, utility } = parse(token);
    const group = groupOf(utility);
    if (group === null) {
      kept.push(token);
      continue;
    }
    if (taken.has(key + group)) continue;
    taken.add(key + group);
    for (const other of OVERRIDES[group] ?? []) taken.add(key + other);
    kept.push(token);
  }
  return kept.toReversed().join(" ");
}

/** shadcn's cn: clsx style inputs, conflicting Tailwind classes resolved so the last one wins. */
export function cn(...inputs: ClassValue[]) {
  return merge(cx(inputs));
}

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
