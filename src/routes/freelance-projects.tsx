import type { RouteDefinition } from "@solidjs/router";
import { FeaturePage } from "@/components/pages/feature/feature-page";
import { preloadFeature } from "@/lib/api/queries";

export const route = {
  preload: ({ location }) => preloadFeature("FREELANCE", location.pathname),
} satisfies RouteDefinition;

export default function FreelanceProjects() {
  return <FeaturePage id="FREELANCE" />;
}
