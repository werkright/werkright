import { createSignal, onSettled } from "solid-js";

/** The logo of the site a job comes from, public/providers/<source id>.svg, the neutral briefcase when there is none. */
export function ProviderLogo(props: { source: string; class: string }) {
  let image: HTMLImageElement | undefined;
  const [missing, setMissing] = createSignal<string>();
  const failed = () => setMissing(props.source);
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
      src={`/providers/${missing() === props.source ? "career-pages" : props.source}.svg`}
      alt=""
      class={props.class}
      onError={failed}
    />
  );
}
