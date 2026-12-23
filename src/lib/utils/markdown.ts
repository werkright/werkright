import { micromark } from "micromark";

/**
 * A posting's CommonMark as html, raw html in it escaped (micromark's default). A gender star between letters
 * (Kund*innen) is text, not emphasis. Plain text sources mark items with `•`, older text has the bullet alone on the
 * line before its item. A run of bullets is a masked contact detail and stays.
 */
export const markdownHtml = (text: string) =>
  micromark(
    text
      .replace(/(\p{L})\*(?=\p{L})/gu, "$1\\*")
      .replace(/^([ \t]*)•(?!•)[ \t]*\n?[ \t]*/gm, "$1- "),
  );
