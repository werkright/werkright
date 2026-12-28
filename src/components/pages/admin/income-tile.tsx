import { useLocale, useT } from "@/i18n";
import { PRICE_CURRENCY, PRO_NET } from "@/lib/config/constants";
import { money } from "@/lib/utils/format";
import type { AdminUsers } from "@/openapi";
import { StatTile } from "./stat-tile";

/** What the running Pro plans bring a month without VAT, cancelled ones left out. */
export function IncomeTile(props: { users: AdminUsers }) {
  const t = useT();
  const locale = useLocale();
  const running = () => props.users.pro - props.users.pro_ending;
  return (
    <StatTile
      icon="icon-[lucide--euro]"
      label={t("ADMIN.INCOME")}
      value={money(running() * PRO_NET, PRICE_CURRENCY, locale())}
    >
      {t("ADMIN.INCOME_NOTE", {
        n: props.users.pro,
        ending: props.users.pro_ending,
      })}
    </StatTile>
  );
}
