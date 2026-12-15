import type { RouteDefinition } from "@solidjs/router";
import { createMemo } from "solid-js";
import { ClosingSection } from "../components/pages/home/closing-section";
import { Features } from "../components/pages/home/features";
import { HeroSection } from "../components/pages/home/hero-section";
import { HubSection } from "../components/pages/home/hub-section";
import { JobTicker } from "../components/pages/home/job-ticker";
import { PlatformTitle } from "../components/pages/home/platform-title";
import { getJobs, getSalaries } from "../lib/api/queries";

export const route = {
  preload: () => {
    void getJobs("", "", 1);
    void getSalaries("", "", "EUR");
  },
} satisfies RouteDefinition;

/** Jobright's landing page section by section, with our copy and live numbers. */
export default function Home() {
  const jobs = createMemo(() => getJobs("", "", 1));
  const pay = createMemo(() => getSalaries("", "", "EUR"));
  return (
    <>
      <HeroSection jobs={jobs()} pay={pay()} />
      <HubSection jobs={jobs()} pay={pay()} />
      <JobTicker jobs={jobs()} />
      <PlatformTitle />
      <Features jobs={jobs()} pay={pay()} />
      <ClosingSection jobs={jobs()} />
    </>
  );
}
