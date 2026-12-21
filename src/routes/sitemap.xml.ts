import { jobSitemap } from "@/openapi";
import { sitemapIndex } from "@/server/sitemap";

export async function GET() {
  return sitemapIndex((await jobSitemap({ page: 0 })).pages);
}
