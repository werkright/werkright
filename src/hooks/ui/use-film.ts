import { createSignal, onSettled } from "solid-js";

/** At this second the element looks like this. The easing leads to the next frame. */
export type Frame = [at: number, look: Keyframe, easing?: string];
/** The frames are read once, when the film starts. */
export type Track = (frames: () => Frame[]) => (el: Element) => void;

/** Every moving part of the hero film on one clock: it loops, starts at `opening` and rests while out of view. */
export function useFilm(seconds: number, opening: number) {
  const tracks: { el: Element; frames: () => Frame[] }[] = [];
  const [playing, setPlaying] = createSignal(false);
  let runs: Animation[] = [];
  let stage: Element | undefined;
  let wanted = false;

  const track: Track = (frames) => (el) => void tracks.push({ el, frames });

  const sync = (visible: boolean) => {
    const now = runs[0]?.currentTime ?? 0;
    for (const run of runs) {
      run.currentTime = now;
      if (wanted && visible) run.play();
      else run.pause();
    }
  };

  onSettled(() => {
    runs = tracks.map(({ el, frames: read }) => {
      const frames = read();
      const first = frames[0]?.[1] ?? {};
      const last = frames.at(-1)?.[1] ?? {};
      const keyframes: Keyframe[] = [
        { ...first, offset: 0 },
        ...frames.map(([at, look, easing]) => ({
          ...look,
          offset: at / seconds,
          easing: easing ?? "ease-in-out",
        })),
        { ...last, offset: 1 },
      ];
      return el.animate(keyframes, {
        duration: seconds * 1000,
        iterations: Infinity,
        fill: "both",
      });
    });
    for (const run of runs) run.currentTime = opening * 1000;
    wanted = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setPlaying(wanted);
    sync(true);
    const watcher = new IntersectionObserver(([entry]) =>
      sync(entry?.isIntersecting ?? false),
    );
    if (stage) watcher.observe(stage);
    return () => {
      watcher.disconnect();
      for (const run of runs) run.cancel();
    };
  });

  return {
    track,
    playing,
    stage: (el: Element) => (stage = el),
    toggle: () => {
      wanted = !wanted;
      setPlaying(wanted);
      sync(true);
    },
  };
}

/** Fades in at `from` and out again at `to`. */
export const shown = (from: number, to: number, fade = 0.35): Frame[] => [
  [from, { opacity: 0 }],
  [from + fade, { opacity: 1 }],
  [to - fade, { opacity: 1 }],
  [to, { opacity: 0 }],
];
