import { For } from "solid-js";
import { useFilm } from "@/hooks/ui/use-film";
import { useT } from "@/i18n";
import type { Page, Salaries } from "@/openapi";
import {
  FormScene,
  ListScene,
  PayScene,
  TrackScene,
  WallScene,
} from "./film-scenes";

const SECONDS = 25;
/** The list stands complete here, the server renders the same picture. */
const OPENING = 10.9;

/** Jobright's hero browser window. Where Jobright plays a video, a film of our own drawn from live jobs. */
export function HeroFilm(props: { jobs: Page; pay: Salaries }) {
  const t = useT();
  const film = useFilm(SECONDS, OPENING);
  const jobs = () => props.jobs.jobs;
  return (
    <div class="overflow-hidden rounded-2xl border border-foreground bg-card">
      <div class="flex h-7 items-center gap-1 border-b border-foreground px-4 lg:h-10">
        <For each={[0, 1, 2]}>
          {() => <span class="size-1.5 rounded-full bg-foreground lg:size-2" />}
        </For>
        <button
          type="button"
          onClick={film.toggle}
          aria-label={t(film.playing() ? "HOME.FILM.PAUSE" : "HOME.FILM.PLAY")}
          class="ml-auto grid size-6 place-items-center rounded-full opacity-40 transition-opacity outline-none hover:opacity-100 focus-visible:opacity-100 focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span
            class={[
              "size-3.5",
              film.playing() ? "icon-[lucide--pause]" : "icon-[lucide--play]",
            ]}
            aria-hidden="true"
          />
        </button>
      </div>
      <div
        ref={film.stage}
        class="@container relative aspect-video overflow-hidden scheme-light"
        inert
        aria-hidden="true"
      >
        <div class="absolute inset-0 bg-film text-left text-[calc(100cqw/64)] leading-normal text-black">
          <PayScene track={film.track} jobs={jobs()} pay={props.pay} />
          <WallScene track={film.track} jobs={jobs()} />
          <ListScene track={film.track} jobs={jobs()} />
          <FormScene track={film.track} jobs={jobs()} />
          <TrackScene track={film.track} jobs={jobs()} />
        </div>
      </div>
    </div>
  );
}
