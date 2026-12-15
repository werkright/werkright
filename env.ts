import * as v from "valibot";

// Server vars are read from process.env at boot and never reach the client bundle.
export default {
  server: {
    WR_API_URL: v.optional(
      v.pipe(v.string(), v.url()),
      "http://127.0.0.1:8080",
    ),
  },
  client: {},
};
