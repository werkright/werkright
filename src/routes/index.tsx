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
import { localeOf, useLocale } from "@/i18n";
import { readSearch, searches } from "@/i18n/routing";
import { getJobs, getSalaries } from "@/lib/api/queries";
import { JobKind } from "@/openapi";

export const route = {
  preload: ({ location }) => {
    void getJobs(
      readSearch(searches["/"], location.search).kind,
      readSearch(searches["/jobs"], ""),
      localeOf(location.pathname),
    );
    void getSalaries(JobKind.job, "", "", "");
  },
} satisfies RouteDefinition;

/** Jobright's landing page section by section, with our copy and live numbers. */
export default function Home() {
  const landing = useLandingKind();
  const locale = useLocale();
  const jobs = createMemo(() =>
    getJobs(landing.kind(), readSearch(searches["/jobs"], ""), locale()),
  );
  const pay = createMemo(() => getSalaries(JobKind.job, "", "", ""));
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
