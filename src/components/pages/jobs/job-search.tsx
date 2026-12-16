import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { Input } from "@/components/ui/input";

/** Pill search above the list, the country filter rides along. */
export function JobSearch(props: { q: string; country: string }) {
  const t = useT();
  const href = useHref();
  return (
    <form action={href("/jobs")} method="get">
      <Input
        size="search"
        icon="icon-[lucide--search]"
        type="search"
        name="q"
        defaultValue={props.q}
        placeholder={t("SEARCH.PLACEHOLDER")}
      />
      <input
        type="hidden"
        name="country"
        value={props.country}
        disabled={!props.country}
      />
    </form>
  );
}
