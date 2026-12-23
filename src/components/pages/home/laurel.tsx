import { For } from "solid-js";

/** Leaves along the stem, outside and inside: x, y and tilt. */
const LEAVES = [
  [17.5, 36.5, 78],
  [11, 33.5, 48],
  [6.6, 28.2, 24],
  [4.4, 21.8, 4],
  [5, 15, -16],
  [8, 8.8, -34],
  [16.5, 30, 122],
  [12, 25, 106],
  [10.4, 19, 88],
  [11.4, 13, 70],
] as const;

/** One of the badges between two laurel branches, 144 by 40 on desktop like Jobright's. */
export function Laurel(props: { top: string; main: string }) {
  return (
    <div class="flex h-7.5 items-center gap-1 sm:h-10 sm:gap-1.5">
      <Branch class="" />
      <div class="min-w-0 text-center leading-none">
        <div class="text-[8px] font-medium whitespace-nowrap min-[360px]:text-[10px] sm:text-[11px]">
          {props.top}
        </div>
        <div class="mt-0.5 text-[11px] font-extrabold whitespace-nowrap sm:text-base/5">
          {props.main}
        </div>
      </div>
      <Branch class="-scale-x-100" />
    </div>
  );
}

function Branch(props: { class: string }) {
  return (
    <svg
      viewBox="0 0 24 42"
      class={["h-full shrink-0", props.class]}
      fill="currentColor"
      aria-hidden="true"
    >
      <path
        d="M20 38.5C9 35 5.5 24 10.5 6"
        fill="none"
        stroke="currentColor"
        stroke-width="1"
      />
      <For each={LEAVES}>
        {([x, y, tilt]) => (
          <path
            d="M0-4.6C2.3-2.2 2.3 1.6 0 4.6-2.3 1.6-2.3-2.2 0-4.6z"
            transform={`translate(${x} ${y}) rotate(${-tilt})`}
          />
        )}
      </For>
    </svg>
  );
}
