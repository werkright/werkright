import { useIsRouting } from "@solidjs/router";

/** Thin top bar while a navigation waits for data, only visible after a short delay so fast pages never flash it. */
export function RouteProgress() {
  const routing = useIsRouting();
  return (
    <div
      aria-hidden="true"
      data-routing={routing() ? "" : undefined}
      class="pointer-events-none fixed inset-x-0 top-0 z-50 h-0.5 origin-left scale-x-0 bg-brand opacity-0 data-routing:animate-[route-progress_8s_cubic-bezier(0.1,0.7,0.2,1)_150ms_forwards] data-routing:opacity-100"
    />
  );
}
