import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Badge } from "@/components/ui/badge";
import { useT } from "@/i18n";

/** Top of Jobright's right column, initial avatar, name and the plan chip, ours the sync state. */
export function UserRow() {
  const t = useT();
  const collections = useCollections();
  return (
    <Show when={collections.me()}>
      {(me) => {
        const name = () => me().name ?? me().email ?? t("TOP.ACCOUNT");
        return (
          <div class="flex items-center gap-2 border-b pb-4">
            <span class="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[13px] font-semibold">
              {name().charAt(0).toUpperCase()}
            </span>
            <span class="min-w-0 flex-1 truncate text-[13px] font-semibold">
              {name()}
            </span>
            <Badge variant="mint" size="tag-lg">
              <span
                class="icon-[lucide--refresh-cw] size-3"
                aria-hidden="true"
              />
              {t("USER.SYNCED")}
            </Badge>
          </div>
        );
      }}
    </Show>
  );
}
