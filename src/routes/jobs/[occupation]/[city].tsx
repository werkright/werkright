import type { RouteDefinition, RouteProps } from "@solidjs/router";
import { Show, createMemo } from "solid-js";
import { CityJobsPage } from "@/components/pages/jobs/city-page";
import { localeOf, useLocale } from "@/i18n";
import { getOccupationCity } from "@/lib/api/queries";
import { cityBySlug } from "@/lib/config/cities";
import { occupationBySlug } from "@/lib/config/occupations";
import type { Locale } from "@/i18n";
import NotFound from "@/routes/[...404]";

const find = (occupation: string, city: string, locale: Locale) => {
  const entry = occupationBySlug(occupation, locale);
  const place = cityBySlug(city, locale);
  return entry && place ? { occupation: entry, city: place } : undefined;
};

export const route = {
  preload: ({ params, location }) => {
    const page = find(
      params.occupation ?? "",
      params.city ?? "",
      localeOf(location.pathname),
    );
    if (page) void getOccupationCity(page.occupation.id, page.city.id);
  },
} satisfies RouteDefinition;

export default function CityJobs(props: RouteProps<"/jobs/:occupation/:city">) {
  const locale = useLocale();
  const page = () => find(props.params.occupation, props.params.city, locale());
  const data = createMemo(async () => {
    const at = page();
    return at ? await getOccupationCity(at.occupation.id, at.city.id) : null;
  });
  const shown = () => {
    const at = page();
    const jobs = data();
    return at && jobs ? { ...at, data: jobs } : undefined;
  };
  return (
    <Show when={shown()} fallback={<NotFound />}>
      {(found) => (
        <CityJobsPage
          occupation={found().occupation}
          city={found().city}
          data={found().data}
        />
      )}
    </Show>
  );
}
