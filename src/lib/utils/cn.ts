import { twMerge } from "tailwind-merge";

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

/** shadcn's cn: clsx style inputs, conflicts resolved by tailwind-merge. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(cx(inputs));
}
