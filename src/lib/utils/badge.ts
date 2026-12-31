/** Links given for a listing are marked as such, search engines ask for it. */
export function badgeRel(badge: { follow?: true }) {
  return badge.follow ? "noopener" : "sponsored nofollow noopener";
}
