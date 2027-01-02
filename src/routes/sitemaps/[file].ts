import type { APIEvent } from "filesystem-routing/api";
import { jobSitemap } from "@/openapi";
import {
  citiesSitemap,
  jobsSitemap,
  pagesSitemap,
  salariesSitemap,
  slowRead,
} from "@/server/sitemap";

export async function GET(event: APIEvent) {
  const file = event.params?.file ?? "";
  if (file === "pages.xml") return pagesSitemap();
  if (file === "salaries.xml") return salariesSitemap();
  if (file === "cities.xml") return citiesSitemap();
  const page = /^jobs-(\d+)\.xml$/.exec(file)?.[1];
  if (page === undefined) return new Response(null, { status: 404 });
  const { jobs } = await jobSitemap({ page: Number(page) }, slowRead());
  if (!jobs.length) return new Response(null, { status: 404 });
  return jobsSitemap(jobs);
}
