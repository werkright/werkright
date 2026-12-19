import { Button } from "@/components/ui/button";
import {
  searchKeyOf,
  useCollections,
  type SearchInput,
} from "@/components/provider/state/collections-provider";
import { useT } from "@/i18n";

/** Keeps the list's current filters as a saved search, or drops it again. */
export function SaveSearchButton(props: SearchInput) {
  const t = useT();
  const collections = useCollections();
  const saved = () =>
    collections.isSearchSaved(searchKeyOf(props.path, props.query));
  return (
    <Button
      variant={saved() ? "chip-active" : "chip"}
      size="chip"
      onClick={() =>
        collections.toggleSearch({
          path: props.path,
          query: props.query,
          label: props.label,
        })
      }
    >
      <span
        class={[
          saved() ? "icon-[lucide--bookmark-check]" : "icon-[lucide--bookmark]",
          "size-3.5",
        ]}
        aria-hidden="true"
      />
      {t(saved() ? "SEARCH.SAVED" : "SEARCH.SAVE")}
    </Button>
  );
}
