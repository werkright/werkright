import * as v from "valibot";
import {
  DeclarationMailInput,
  declarationMail,
} from "@/components/email/declaration";
import {
  PlanStartedInput,
  planStartedMail,
} from "@/components/email/plan-started";
import {
  SavedSearchInput,
  savedSearchMail,
} from "@/components/email/saved-search";
import type { Email } from "@/openapi";

const Input = v.variant("kind", [
  SavedSearchInput,
  PlanStartedInput,
  DeclarationMailInput,
]) satisfies v.GenericSchema<Email>;

/** Writes the mail the API asks for, by its `kind`, with the site's wording and links. Only for calls from inside
 * the stack: every request through Traefik carries X-Forwarded-For. */
export async function POST(event: { request: Request }) {
  const request = event.request;
  if (request.headers.has("x-forwarded-for"))
    return new Response(null, { status: 404 });
  const parsed = v.safeParse(Input, await request.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const mail = parsed.output;
  switch (mail.kind) {
    case "saved_search":
      return Response.json(await savedSearchMail(mail));
    case "plan_started":
      return Response.json(await planStartedMail(mail));
    case "declaration":
      return Response.json(await declarationMail(mail));
  }
}
