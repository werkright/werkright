import { useT } from "../../../i18n";
import { useHref } from "../../../i18n/routing";
import { Input } from "../../ui/input";

/** Pill search above the list, the country filter rides along. */
export function JobSearch(props: { q: string; country: string }) {
  const t = useT();
  const href = useHref();
  return (
    <form action={href("/jobs")} method="get" class="relative">
      <span
        class="pointer-events-none absolute top-1/2 left-4 icon-[lucide--search] size-4 -translate-y-1/2 text-muted-foreground"
        aria-hidden="true"
      />
      <Input
        type="search"
        name="q"
        value={props.q}
        placeholder={t("SEARCH.PLACEHOLDER")}
        class="h-11! rounded-full! bg-card! pl-11! text-[15px]!"
      />
      <input type="hidden" name="country" value={props.country} />
    </form>
  );
}
