import { ProviderLogo } from "@/components/elements/job/provider-logo";
import { useT } from "@/i18n";
import { sourceName } from "@/lib/utils/format";

/** A source's logo and name, with the country when a row counts only one. */
export function SourceName(props: { source: string; country?: string }) {
  const t = useT();
  return (
    <span class="flex min-w-0 items-center gap-2.5">
      <ProviderLogo
        source={props.source}
        class="size-5 shrink-0 rounded-sm object-contain"
      />
      <span class="min-w-0 truncate font-medium">
        {sourceName(props.source, t)}
      </span>
      <span class="text-muted-foreground empty:hidden">{props.country}</span>
    </span>
  );
}
