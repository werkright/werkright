/** Typed reads of a URL's search params, each with the fallback for a missing or unknown value. */
export function searchReader(search: string) {
  const params = new URLSearchParams(search);
  return {
    str: (key: string, fallback = "") => params.get(key) ?? fallback,
    int: (key: string, fallback: number) => {
      const n = Number(params.get(key));
      // The API reads numbers as 32 bit.
      return Number.isInteger(n) && n > 0 && n <= 0xffffffff ? n : fallback;
    },
    /** A comma separated list, kept to `values` in their order when given, each value once. */
    list: (key: string, values?: readonly string[]) => {
      const got = (params.get(key) ?? "")
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean);
      return (
        values ? values.filter((v) => got.includes(v)) : [...new Set(got)]
      ).join(",");
    },
    oneOf: <const T extends string, const F extends T | "">(
      key: string,
      values: readonly T[],
      fallback: F,
    ): T | F => values.find((value) => value === params.get(key)) ?? fallback,
  };
}

/** The values of a comma separated filter. */
export const listOf = (list: string) => (list ? list.split(",") : []);

/** A comma separated filter with `value` added, or taken out when it is in. */
export function toggled(list: string, value: string) {
  const values = listOf(list);
  return (
    values.includes(value)
      ? values.filter((v) => v !== value)
      : [...values, value]
  ).join(",");
}

export type SearchReader = ReturnType<typeof searchReader>;

/** A list search as saved searches keep it: the params sorted, empty ones and the page left out, so the same filters give one key. */
export function canonicalQuery(search: string) {
  const params = [...new URLSearchParams(search)].filter(
    ([key, value]) => value !== "" && key !== "page",
  );
  params.sort(([a], [b]) => a.localeCompare(b));
  return new URLSearchParams(params).toString();
}
