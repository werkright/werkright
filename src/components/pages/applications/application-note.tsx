import { Show, createSignal, onCleanup, onSettled } from "solid-js";
import { useCollections } from "@/components/provider/state/collections-provider";
import { Textarea } from "@/components/ui/textarea";
import { useT } from "@/i18n";
import { MAX_NOTE } from "@/lib/config/constants";
import type { ApplicationDetail } from "@/openapi";

/** Typed notes the account refused, a row built anew shows them again. */
export const UNSAVED_NOTES = new Map<number, string>();

/** The note of an application, stored when the person stops typing or leaves the field. */
export function ApplicationNote(props: { application: ApplicationDetail }) {
  const t = useT();
  const collections = useCollections();
  const [typed, setTyped] = createSignal(() =>
    UNSAVED_NOTES.get(props.application.id),
  );
  const [failed, setFailed] = createSignal(() =>
    UNSAVED_NOTES.has(props.application.id),
  );
  let store: (() => void) | undefined;
  let timer: ReturnType<typeof setTimeout> | undefined;

  const flush = () => {
    clearTimeout(timer);
    store?.();
    store = undefined;
  };
  // Fires before pagehide, while a request still leaves the closing tab.
  const hidden = () => {
    if (document.visibilityState === "hidden") flush();
  };
  onSettled(() => {
    document.addEventListener("visibilitychange", hidden);
    return () => document.removeEventListener("visibilitychange", hidden);
  });
  // The store takes no writes while an owner is being disposed.
  onCleanup(() => queueMicrotask(flush));

  return (
    <>
      <Textarea
        ref={(field) => queueMicrotask(() => field.focus())}
        maxlength={MAX_NOTE}
        aria-label={t("APPLICATIONS.NOTE")}
        placeholder={t("APPLICATIONS.NOTE_PLACEHOLDER")}
        value={typed() ?? props.application.note}
        onInput={(event) => {
          const id = props.application.id;
          const note = event.currentTarget.value;
          setTyped(note);
          store = () => {
            UNSAVED_NOTES.set(id, note);
            collections.save(id, { note }).then(
              () => {
                if (UNSAVED_NOTES.get(id) === note) UNSAVED_NOTES.delete(id);
                setFailed(false);
              },
              () => setFailed(true),
            );
          };
          clearTimeout(timer);
          timer = setTimeout(flush, 500);
        }}
        onBlur={flush}
      />
      <Show when={failed()}>
        <p role="alert" class="text-[13px] text-destructive">
          {t("APPLICATIONS.SAVE_FAILED")}
        </p>
      </Show>
    </>
  );
}
