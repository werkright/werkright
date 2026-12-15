import { defineConfig } from "orval";

const apiUrl = process.env.WR_API_URL ?? "http://127.0.0.1:8080";

export default defineConfig({
  api: {
    input: { target: `${apiUrl}/openapi.json` },
    output: {
      target: "./src/openapi/client.ts",
      // Models apart from the fetch functions, so client code never pulls in the server mutator.
      schemas: "./src/openapi/model",
      client: "fetch",
      override: {
        mutator: { path: "./src/server/fetch.ts", name: "apiFetch" },
        fetch: { includeHttpResponseReturnType: false },
      },
    },
    hooks: { afterAllFilesWrite: "oxfmt" },
  },
});
