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
  },
  client: {
    VITE_APP_NAME: v.pipe(v.string(), v.minLength(1)),
    VITE_GITHUB_URL: v.pipe(v.string(), v.url()),
  },
};
