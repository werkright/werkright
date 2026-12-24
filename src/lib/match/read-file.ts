/** Reads a CV in the visitor's browser. Nothing here talks to a server, the readers load only when a file is picked. */

/** Why a file gave no text, each has its own words on the page. */
export type ReadProblem = "kind" | "scan" | "broken";

export class ReadError extends Error {
  constructor(readonly problem: ReadProblem) {
    super(problem);
  }
}

type Piece = { x: number; y: number; width: number; text: string };

/** Fewer characters than this on a page are a picture of a CV. */
const SCAN_CHARS = 80;
const ROW = 3.5;
const STEP = 3;

/**
 * The gap between two columns, null when the page has one. After the layout probe of OfflineCV (Apache 2.0,
 * github.com/116-Labs/OfflineCV): the widest strip in the middle of the page that almost no row prints on.
 */
function gutter(rows: Piece[][], width: number): number | null {
  const cells = Math.ceil(width / STEP);
  const covered = Array.from({ length: cells }, () => 0);
  for (const row of rows) {
    const printed = new Set<number>();
    for (const piece of row)
      for (
        let c = Math.max(0, Math.floor(piece.x / STEP));
        c <= Math.min(cells - 1, Math.floor((piece.x + piece.width) / STEP));
        c++
      )
        printed.add(c);
    for (const c of printed) covered[c] = (covered[c] ?? 0) + 1;
  }
  let best = { length: 0, middle: 0 };
  let start = -1;
  for (let c = Math.floor(cells * 0.2); c <= Math.ceil(cells * 0.8); c++) {
    if ((covered[c] ?? 0) / rows.length > 0.04) start = -1;
    else {
      if (start < 0) start = c;
      if (c - start + 1 > best.length)
        best = { length: c - start + 1, middle: ((start + c) / 2) * STEP };
    }
  }
  if (best.length * STEP < width * 0.01) return null;
  const left = rows.filter((row) => row.some((p) => p.x < best.middle)).length;
  const right = rows.filter((row) =>
    row.some((p) => p.x >= best.middle),
  ).length;
  return left >= 4 && right >= 4 ? best.middle : null;
}

function rowsOf(pieces: Piece[]): Piece[][] {
  const rows: Piece[][] = [];
  for (const piece of pieces.toSorted((a, b) => b.y - a.y)) {
    const row = rows.at(-1);
    if (row?.[0] && Math.abs(row[0].y - piece.y) <= ROW) row.push(piece);
    else rows.push([piece]);
  }
  return rows;
}

/** A page's lines from top to bottom, two columns one after the other. */
function pageText(pieces: Piece[], width: number): string {
  const rows = rowsOf(pieces);
  const middle = rows.length >= 8 ? gutter(rows, width) : null;
  const columns =
    middle === null
      ? [rows]
      : [
          rowsOf(pieces.filter((p) => p.x < middle)),
          rowsOf(pieces.filter((p) => p.x >= middle)),
        ];
  return columns
    .flat()
    .map((row) =>
      row
        .toSorted((a, b) => a.x - b.x)
        .map((p) => p.text)
        .join(" "),
    )
    .join("\n");
}

async function readPdf(file: File): Promise<string> {
  const pdf = await import("pdfjs-dist");
  const worker = await import("pdfjs-dist/build/pdf.worker.min.mjs?url");
  pdf.GlobalWorkerOptions.workerSrc = worker.default;
  const task = pdf.getDocument({ data: await file.arrayBuffer() });
  try {
    const doc = await task.promise;
    const pages: string[] = [];
    for (let n = 1; n <= doc.numPages; n++) {
      const page = await doc.getPage(n);
      const content = await page.getTextContent();
      const pieces: Piece[] = [];
      for (const item of content.items)
        if ("str" in item && item.str.trim())
          pieces.push({
            x: Number(item.transform[4]),
            y: Number(item.transform[5]),
            width: item.width,
            text: item.str,
          });
      pages.push(pageText(pieces, page.getViewport({ scale: 1 }).width));
    }
    const text = pages.join("\n");
    if (text.length < SCAN_CHARS * pages.length) throw new ReadError("scan");
    return text;
  } finally {
    await task.destroy();
  }
}

async function readDocx(file: File): Promise<string> {
  const mammoth = await import("mammoth");
  const read = await mammoth.extractRawText({
    arrayBuffer: await file.arrayBuffer(),
  });
  return read.value;
}

export async function readCv(file: File): Promise<string> {
  const ending = file.name.split(".").at(-1)?.toLowerCase();
  try {
    if (ending === "pdf") return await readPdf(file);
    if (ending === "docx") return await readDocx(file);
    if (ending === "txt" || ending === "md") return await file.text();
  } catch (error) {
    throw error instanceof ReadError ? error : new ReadError("broken");
  }
  throw new ReadError("kind");
}
