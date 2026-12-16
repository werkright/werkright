import { useT } from "@/i18n";
import { useHref } from "@/i18n/routing";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/components/ui/input-group";

/** Pill search above the list, the country filter rides along. */
export function JobSearch(props: { q: string; country: string }) {
  const t = useT();
  const href = useHref();
  return (
    <form action={href("/jobs")} method="get">
      <InputGroup variant="search">
        <InputGroupInput
          type="search"
          name="q"
          defaultValue={props.q}
          placeholder={t("SEARCH.PLACEHOLDER")}
        />
        <InputGroupAddon>
          <span class="icon-[lucide--search] size-4" aria-hidden="true" />
        </InputGroupAddon>
      </InputGroup>
      <input
        type="hidden"
        name="country"
        value={props.country}
        disabled={!props.country}
      />
    </form>
  );
}
