import type { RouteDefinition } from "@solidjs/router";
import { createMemo, isPending } from "solid-js";
import { ClosingSection } from "@/components/pages/home/closing-section";
import { FaqSection } from "@/components/pages/home/faq-section";
import { Features } from "@/components/pages/home/features";
import { HeroSection } from "@/components/pages/home/hero-section";
import { HubSection } from "@/components/pages/home/hub-section";
import { JobTicker } from "@/components/pages/home/job-ticker";
import { LiveJobsSection } from "@/components/pages/home/live-jobs-section";
import { PlatformTitle } from "@/components/pages/home/platform-title";
import { useLandingKind } from "@/hooks/ui/use-landing-kind";
import { getJobs, getSalaries } from "@/lib/api/queries";
import { JobKind } from "@/openapi/model";

export const route = {
  preload: ({ location }) => {
    const kind = new URLSearchParams(location.search).get("kind");
    void getJobs(
      kind === JobKind.freelance ? JobKind.freelance : JobKind.job,
      "",
      "",
      1,
    );
    void getSalaries("", "", "EUR");
  },
} satisfies RouteDefinition;

/** Jobright's landing page section by section, with our copy and live numbers. */
export default function Home() {
  const landing = useLandingKind();
  const jobs = createMemo(() => getJobs(landing.kind(), "", "", 1));
  const pay = createMemo(() => getSalaries("", "", "EUR"));
  const loading = () => isPending(() => jobs());
  return (
    <div
      aria-busy={loading() ? "true" : undefined}
      class={["transition-opacity", loading() && "opacity-60 delay-150"]}
    >
      <HeroSection jobs={jobs()} pay={pay()} />
      <HubSection jobs={jobs()} pay={pay()} />
      <JobTicker jobs={jobs()} />
      <PlatformTitle />
      <Features jobs={jobs()} pay={pay()} />
      <LiveJobsSection jobs={jobs()} />
      <div class="mt-6 lg:mt-12 lg:rounded-tl-[120px] lg:bg-hero">
        <FaqSection />
        <ClosingSection jobs={jobs()} />
      </div>
    </div>
  );
}
