import { createSignal } from "solid-js";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n";

/** A small icon button that copies a text and shows a check for a moment. */
export function CopyButton(props: { text: string }) {
  const t = useT();
  const [copied, setCopied] = createSignal(false);
  const copy = () =>
    void navigator.clipboard.writeText(props.text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  return (
    <Button
      variant="ghost"
      size="icon-xs"
      aria-label={copied() ? t("COMMON.COPIED") : t("COMMON.COPY")}
      onClick={copy}
    >
      <span
        class={[
          copied() ? "icon-[lucide--check]" : "icon-[lucide--copy]",
          "size-3.5",
        ]}
        aria-hidden="true"
      />
    </Button>
  );
}
