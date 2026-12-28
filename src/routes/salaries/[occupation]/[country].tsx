import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { OccupationPage } from "@/components/pages/salaries/occupation-page";
import { localeOf, useLocale } from "@/i18n";
import { getOccupation } from "@/lib/api/queries";
import {
  OCCUPATION_PAGES,
  occupationBySlug,
  payCountryBySlug,
} from "@/lib/config/occupations";
import type { Locale } from "@/i18n";
import NotFound from "@/routes/[...404]";

const find = (occupation: string, country: string, locale: Locale) => {
  const entry = OCCUPATION_PAGES && occupationBySlug(occupation, locale);
  const place = payCountryBySlug(country, locale);
  return entry && place ? { occupation: entry, country: place } : undefined;
};

export const route = {
  preload: ({ params, location }) => {
    const page = find(
      params.occupation ?? "",
      params.country ?? "",
      localeOf(location.pathname),
    );
    if (page) void getOccupation(page.occupation.id, page.country.code);
  },
} satisfies RouteDefinition;

export default function OccupationPay(
  props: RouteProps<"/salaries/:occupation/:country">,
) {
  const locale = useLocale();
  const page = () =>
    find(props.params.occupation, props.params.country, locale());
  const data = createMemo(async () => {
    const at = page();
    return at ? await getOccupation(at.occupation.id, at.country.code) : null;
  });
  const shown = () => {
    const at = page();
    const pay = data();
    return at && pay ? { ...at, data: pay } : undefined;
  };
  return (
    <Show when={shown()} fallback={<NotFound />}>
      {(found) => (
        <OccupationPage
          occupation={found().occupation}
          country={found().country}
          data={found().data}
        />
      )}
    </Show>
  );
}
