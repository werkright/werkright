/** A run of text, bold when the source marked it with `**`. */
export type Span = { text: string; bold: boolean };

export type ListItem = { depth: number; spans: Span[] };

export type Block =
  | { kind: "heading"; spans: Span[] }
  | { kind: "paragraph"; lines: Span[][] }
  | { kind: "list"; ordered: boolean; items: ListItem[] };

const ITEM = /^(\s*)(?:([-*•])|(\d+)[.)])\s+(.*)$/;
const HEADING = /^#{1,6}\s+(.*)$/;
// Older text has the bullet of an item whose text sat in a paragraph alone on its own line.
const LONE_BULLET = /^\s*[-*•]\s*$/;

function spans(line: string): Span[] {
  return line
    .split(/\*\*(.+?)\*\*/)
    .map((text, i) => ({ text, bold: i % 2 === 1 }))
    .filter((s) => s.text !== "");
}

/**
 * Reads the Markdown subset sitedriver's `ctx.markdown` writes (`## ` headings, `- ` and `1. ` items, `**bold**`)
 * and the older plain text with `•` items. Items split by blank lines, as the older text has them, stay one list.
 */
export function parseDescription(text: string): Block[] {
  const blocks: Block[] = [];
  let paragraph: Span[][] | null = null;
  let bullet = false;
  for (const raw of text.split("\n")) {
    let line = raw.trimEnd();
    if (!line.trim()) {
      paragraph = null;
      continue;
    }
    if (LONE_BULLET.test(line)) {
      bullet = true;
      continue;
    }
    if (bullet) {
      line = `- ${line.trim()}`;
      bullet = false;
    }
    const heading = HEADING.exec(line);
    const item = ITEM.exec(line);
    if (heading) {
      paragraph = null;
      blocks.push({ kind: "heading", spans: spans(heading[1] ?? "") });
    } else if (item) {
      paragraph = null;
      const ordered = item[3] !== undefined;
      const last = blocks.at(-1);
      const entry = {
        depth: Math.floor((item[1] ?? "").length / 2),
        spans: spans(item[4] ?? ""),
      };
      if (last?.kind === "list" && last.ordered === ordered)
        last.items.push(entry);
      else blocks.push({ kind: "list", ordered, items: [entry] });
    } else if (paragraph) {
      paragraph.push(spans(line));
    } else {
      paragraph = [spans(line)];
      blocks.push({ kind: "paragraph", lines: paragraph });
    }
  }
  return blocks;
}
