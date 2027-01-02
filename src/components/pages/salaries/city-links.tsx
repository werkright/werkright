import { For, Show } from "solid-js";
import { useLocale } from "@/i18n";
import { useHref } from "@/i18n/routing";
import { cityById } from "@/lib/config/cities";
import { occupationById } from "@/lib/config/occupations";
import type { CityPage } from "@/openapi";

/** Links to the pages of jobs by occupation and city, named by what differs between them. */
export function CityLinks(props: {
  pages: CityPage[];
  by: "city" | "occupation";
}) {
  const locale = useLocale();
  const href = useHref();
  const links = () =>
    props.pages.flatMap((page) => {
      const occupation = occupationById(page.occupation);
      const city = cityById(page.city);
      return occupation && city ? [{ occupation, city, jobs: page.jobs }] : [];
    });
  return (
    <ul class="grid gap-x-10 sm:grid-cols-2">
      <For each={links()}>
        {(link) => (
          <li class="flex justify-between gap-3 border-b py-1.5 text-sm/5.5">
            <a
              class="underline-offset-2 hover:underline"
              href={href("/jobs/:occupation/:city", {
                occupation: link.occupation.slug[locale()],
                city: link.city.slug[locale()],
              })}
            >
              <Show
                when={props.by === "city"}
                fallback={link.occupation.name[locale()]}
              >
                {link.city.name[locale()]}
              </Show>
            </a>
            <span class="text-muted-foreground tabular-nums">
              {link.jobs.toLocaleString(locale())}
            </span>
          </li>
        )}
      </For>
    </ul>
  );
}
