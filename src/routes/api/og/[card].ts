import { og } from "@/og/cards";
import { admitReads } from "@/server/visitors";

/** A share image. Every new one reads its job, so it counts like a visit of the page. */
export async function GET(event: { request: Request }) {
  try {
    await admitReads();
  } catch {
    return new Response(null, { status: 429 });
  }
  return og.handle(event.request);
}
