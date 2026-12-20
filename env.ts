import * as v from "valibot";

// Server vars are read from process.env at boot and never reach the client bundle.
// Client vars (VITE_ prefix) are baked into the build. Brand values live only in .env files
// (.env.production for the image), never in code, so the site stays white label.
export default {
  server: {
    WR_API_URL: v.optional(
      v.pipe(v.string(), v.url()),
      "http://127.0.0.1:8080",
    ),
    // Impressum identity, set in the deployment so the public repo never holds it. Empty shows a placeholder.
    WR_LEGAL_NAME: v.optional(v.string(), ""),
    WR_LEGAL_ADDRESS: v.optional(v.string(), ""),
    WR_LEGAL_VAT_ID: v.optional(v.string(), ""),
    WR_CONTACT_EMAIL: v.pipe(v.string(), v.email()),
  },
  client: {
    VITE_APP_NAME: v.pipe(v.string(), v.minLength(1)),
    VITE_GITHUB_URL: v.pipe(v.string(), v.url()),
    // The public origin, for links that leave the site (mails), where no request tells it.
    VITE_SITE_URL: v.pipe(v.string(), v.url()),
  },
};
