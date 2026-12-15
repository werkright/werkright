import * as v from "valibot";

// Server vars are read from process.env at boot and never reach the client bundle.
// Client vars (VITE_ prefix) are baked into the build.
export default {
  server: {
    WR_API_URL: v.optional(
      v.pipe(v.string(), v.url()),
      "http://127.0.0.1:8080",
    ),
  },
  client: {
    VITE_APP_NAME: v.optional(v.pipe(v.string(), v.minLength(1)), "werkright"),
    VITE_GITHUB_URL: v.optional(
      v.pipe(v.string(), v.url()),
      "https://github.com/werkright",
    ),
  },
};
