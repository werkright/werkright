// Legal forms say nothing about the company, "Kischkel Personal GmbH" reads as KP.
const LEGAL_FORMS =
  /^(gmbh|ag|se|kg|ohg|ug|mbh|co|inc|llc|ltd|plc|sa|sas|srl|bv|nv|ab|as|oy|corp|corporation|company|group|holding)$/i;

/** Up to two initials from the words of a company name. */
export function companyInitials(name: string) {
  const words = name
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((word) => word && !LEGAL_FORMS.test(word));
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}

/** A stable hue per company, the same name always gets the same color. */
export function companyHue(name: string) {
  let hash = 0;
  for (const char of name) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return Math.abs(hash) % 360;
}
