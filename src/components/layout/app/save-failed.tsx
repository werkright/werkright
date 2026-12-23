import { Show } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { useSigninHref } from "@/hooks/ui/use-signin-href";
import { useT } from "@/i18n";

/** Says that the last change was not stored, above the page until it is closed or the next change is made. */
export function SaveFailed() {
  const t = useT();
  const signinHref = useSigninHref();
  const collections = useCollections();
  return (
    <Show when={collections.failed()}>
      <div
        role="alert"
        class="fixed inset-x-4 bottom-20 z-40 mx-auto flex w-fit items-center gap-3 rounded-xl bg-foreground py-2 pr-2 pl-4 text-sm text-background shadow-lg sm:bottom-6"
      >
        <span>
          {t(
            collections.failed() === "signOut"
              ? "COLLECTIONS.SIGN_OUT_FAILED"
              : collections.me()
                ? "COLLECTIONS.NOT_SAVED"
                : "COLLECTIONS.SIGNED_OUT",
          )}
        </span>
        <Show when={!collections.me()}>
          <a href={signinHref()} class="font-semibold underline">
            {t("TOP.SIGN_IN")}
          </a>
        </Show>
        <button
          type="button"
          aria-label={t("DETAIL.CLOSE")}
          class="grid size-8 cursor-pointer place-items-center rounded-lg outline-none hover:bg-background/15 focus-visible:ring-2 focus-visible:ring-background"
          onClick={() => collections.dismissFailed()}
        >
          <span class="icon-[lucide--x] size-4" aria-hidden="true" />
        </button>
      </div>
    </Show>
  );
}
