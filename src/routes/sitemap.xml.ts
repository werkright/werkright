import { jobSitemap } from "@/openapi";
import { sitemapIndex, slowRead } from "@/server/sitemap";

export async function GET() {
  return sitemapIndex((await jobSitemap(undefined, slowRead())).pages);
}
