import { createSignal, onSettled } from "solid-js";

const NEUTRAL = "/providers/career-pages.svg";

/**
 * The employer's logo when we have it, else the logo of the site the job comes from, public/providers/<source id>.svg,
 * the neutral briefcase when there is none.
 */
export function ProviderLogo(props: {
  source: string;
  logo?: string | null;
  class: string;
}) {
  let image: HTMLImageElement | undefined;
  const [missing, setMissing] = createSignal<string[]>([]);
  const address = () =>
    [
      ...(props.logo ? [`/logos/${props.logo}.png`] : []),
      `/providers/${props.source}.svg`,
    ].find((src) => !missing().includes(src)) ?? NEUTRAL;
  const failed = () => setMissing((held) => [...held, address()]);
  onSettled(() => {
    // The server's image can fail before the error handler is attached. One that has not started yet has no currentSrc.
    if (image?.currentSrc && image.complete && image.naturalWidth === 0)
      failed();
  });
  return (
    <img
      ref={(el) => {
        image = el;
      }}
      src={address()}
      alt=""
      class={props.class}
      onError={failed}
    />
  );
}
