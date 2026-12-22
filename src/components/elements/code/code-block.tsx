import { CopyButton } from "./copy-button";

/** A command or a snippet with its copy button, long lines wrap. */
export function CodeBlock(props: { code: string }) {
  return (
    <div class="flex items-start gap-2 rounded-lg bg-muted py-2 pr-2 pl-3">
      <pre class="min-w-0 flex-1 py-0.5 text-[13px]/5 wrap-anywhere whitespace-pre-wrap">
        <code>{props.code}</code>
      </pre>
      <CopyButton text={props.code} />
    </div>
  );
}
