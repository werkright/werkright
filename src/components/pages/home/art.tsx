import { For } from "solid-js";

/** Someone on the way to work with a briefcase, for the job numbers. */
export function Runner(props: { class: string }) {
  return (
    <svg
      viewBox="0 0 96 96"
      class={props.class}
      fill="none"
      stroke="currentColor"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <circle cx="61" cy="14" r="8.5" fill="currentColor" stroke="none" />
      <path d="M54 31 43 55" stroke-width="13" />
      <path d="M55 32 66 45l14-4" stroke-width="7" />
      <path d="M50 31 33 34 25 47" stroke-width="7" />
      <path d="M44 56 60 65l-3 20" stroke-width="8.5" />
      <path d="M42 57 34 73 16 74" stroke-width="8.5" />
      <rect
        x="10"
        y="49"
        width="26"
        height="18"
        rx="3"
        fill="currentColor"
        stroke="none"
      />
      <path d="M18 49v-3.5h10V49" stroke-width="3" />
      <path d="M4 92h88" stroke-width="3" />
    </svg>
  );
}

const HEART = [
  "0011000110",
  "0111101111",
  "1111111111",
  "1111111111",
  "1111111111",
  "0111111110",
  "0011111100",
  "0001111000",
  "0000110000",
];

/** The heart of small squares beside the live numbers. */
export function PixelHeart(props: { class: string }) {
  return (
    <svg viewBox="0 0 110 100" class={props.class} aria-hidden="true">
      <For each={HEART}>
        {(row, y) => (
          <For each={[...row]}>
            {(cell, x) =>
              cell === "1" ? (
                <rect
                  x={x() * 11 + 0.75}
                  y={y() * 11 + 0.75}
                  width="9.5"
                  height="9.5"
                  rx="1"
                  class="fill-pink-300/25 stroke-pink-300"
                />
              ) : null
            }
          </For>
        )}
      </For>
    </svg>
  );
}

/** A desk by the window, a paper plane on its way and someone waving, in one line weight. */
export function DeskScene(props: { class: string }) {
  return (
    <svg
      viewBox="0 0 1200 290"
      class={props.class}
      fill="none"
      stroke="currentColor"
      stroke-width="1.6"
      stroke-linecap="round"
      stroke-linejoin="round"
      aria-hidden="true"
    >
      <path
        d="M21 78C60 40 128 22 168 48c20-34 92-44 140-16 40-14 88 24 92 78 40 4 74 34 72 78 10 38 2 72-12 101H21z"
        class="fill-card"
      />
      <path d="M21 289V20Q21 1 40 1h1120q19 0 19 19v269M0 289h1200" />

      <g>
        <rect
          x="70"
          y="86"
          width="286"
          height="164"
          rx="12"
          class="fill-card"
        />
        <rect x="79" y="95" width="268" height="146" rx="6" class="fill-hero" />
        <path d="M190 250v39M236 250v39M176 289h74" />
        <path d="M100 118h70v98h-70z" class="fill-card" />
        <path d="M110 133h34M110 145h50M110 157h44M110 169h50" />
        <rect
          x="110"
          y="184"
          width="38"
          height="16"
          rx="8"
          class="fill-brand"
        />
        <path d="M196 206v-28M222 206v-46M248 206v-64M274 206v-38M300 206v-52M184 206h130" />
        <path d="m192 160 32-18 26-24 26 14 34-22" />
        <circle cx="310" cy="110" r="4" class="fill-brand" />
      </g>

      <g transform="translate(-50 0)">
        <path d="M392 246h52l-7 43h-38z" class="fill-card" />
        <path
          d="M418 246c-4-20-22-30-36-28 2 16 16 27 36 28zM418 246c0-22 14-36 32-38 2 18-10 34-32 38zM418 246c-10-20-8-42 4-56 12 14 10 38-4 56z"
          class="fill-card"
        />
      </g>

      <g transform="translate(40 -14)">
        <path d="M500 150c22 26 50 16 44-6s-34-10-22 10 52 10 92-34" />
        <path d="m618 116 70-52-34 78-12-20z" class="fill-card" />
        <path d="m688 64-46 58-3 24 15-14" />
      </g>

      <g>
        <circle cx="905" cy="38" r="9" class="fill-card" />
        <circle cx="928" cy="58" r="5" class="fill-card" />
        <path
          d="M1046 289c-2-44 4-76 32-88 16-8 52-8 68 0 24 10 32 40 33 88z"
          class="fill-card"
        />
        <path
          d="M1060 218c-26-8-54-36-74-72l20-12c18 28 40 50 74 64"
          class="fill-card"
        />
        <path d="m999 138-18 11" />
        <path
          d="M986 146c-12-6-20-20-20-34 0-8 8-8 10 0l3 8-7-34c-2-9 8-11 11-2l8 30-2-36c0-10 11-10 12 0l3 36 5-28c2-9 12-7 11 2l-3 34c0 10-6 18-12 22"
          class="fill-card"
        />
        <path d="M1098 176v28c8 10 24 10 32 0v-30" class="fill-card" />
        <path
          d="M1074 126c-2 34 12 60 40 60s44-26 42-60c-2-28-20-42-41-42s-39 14-41 42z"
          class="fill-card"
        />
        <path
          d="M1064 166c-14-20-14-62 6-84 20-22 66-26 88-2 20 22 20 66 8 90-6 6-14 2-12-6 4-22 2-38-8-52-20 8-50 8-66-4-10 14-10 32-4 52 2 8-8 12-12 6z"
          fill="currentColor"
        />
        <g class="fill-card">
          <circle cx="1099" cy="136" r="11" />
          <circle cx="1133" cy="136" r="11" />
        </g>
        <path d="M1110 135c4-3 8-3 12 0" />
        <g fill="currentColor" stroke="none">
          <circle cx="1100" cy="137" r="3" />
          <circle cx="1132" cy="137" r="3" />
        </g>
        <path d="M1115 146c-2 5 0 7 4 7M1102 164c8 8 20 8 28 0" />
        <path d="M1074 289v-34M1152 289v-34M1090 202c14 16 36 16 48 0" />
      </g>
    </svg>
  );
}
