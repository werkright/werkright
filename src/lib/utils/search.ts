/** Typed reads of a URL's search params, each with the fallback for a missing or unknown value. */
export function searchReader(search: string) {
  const params = new URLSearchParams(search);
  return {
    str: (key: string, fallback = "") => params.get(key) ?? fallback,
    int: (key: string, fallback: number) => {
      const n = Number(params.get(key));
      return Number.isSafeInteger(n) && n > 0 ? n : fallback;
    },
    oneOf: <const T extends string, const F extends T | "">(
      key: string,
      values: readonly T[],
      fallback: F,
    ): T | F => values.find((value) => value === params.get(key)) ?? fallback,
  };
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
