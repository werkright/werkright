import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Badge } from "@/components/ui/badge";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";

/** Top of Jobright's right column, initial avatar, name and the plan chip, ours the sync state. */
export function UserRow() {
  const t = useT();
  const signinHref = useSigninHref();
  const collections = useCollections();
  const name = () => {
    const me = collections.me();
    return me ? (me.name ?? me.email ?? t("TOP.ACCOUNT")) : t("USER.GUEST");
  };
  return (
    <div class="flex items-center gap-2 border-b pb-4">
      <span class="grid size-8 shrink-0 place-items-center rounded-full bg-muted text-[13px] font-semibold">
        {name().charAt(0).toUpperCase()}
      </span>
      <span class="min-w-0 flex-1 truncate text-[13px] font-semibold">
        {name()}
      </span>
      <Show
        when={collections.me()}
        fallback={
          <Badge
            variant="mint"
            size="tag-lg"
            render={(badge) => <a {...badge} href={signinHref()} />}
          >
            {t("TOP.SIGN_IN")}
          </Badge>
        }
      >
        <Badge variant="mint" size="tag-lg">
          <span class="icon-[lucide--refresh-cw] size-3" aria-hidden="true" />
          {t("USER.SYNCED")}
        </Badge>
      </Show>
    </div>
  );
}
