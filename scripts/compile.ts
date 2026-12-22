// Compiles dist/ ahead of time into one native binary for this platform: client files embedded as static Bun.serve
// routes, everything else through Solid's handleRequest.
import { readdirSync } from "node:fs";

const files = readdirSync("dist/client", {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile() && !/\.(br|gz)$/.test(entry.name))
  .map((entry) =>
    `${entry.parentPath}/${entry.name}`.replace("dist/client/", ""),
  );

const cache = (file: string) =>
  file.startsWith("assets/")
    ? "public, max-age=31536000, immutable"
    : "public, max-age=3600";

const entry = `import { handleRequest } from './server/server.js';
${files.map((file, i) => `import f${i} from './client/${file}' with { type: 'file' };`).join("\n")}

const server = Bun.serve({
  port: Number(process.env.PORT ?? 3000),
  hostname: process.env.HOST,
  routes: {
${files.map((file, i) => `    '/${file}': new Response(Bun.file(f${i}), { headers: { 'cache-control': '${cache(file)}' } }),`).join("\n")}
  },
  fetch: (request) => handleRequest(request),
});
console.log('Listening on', server.url.href);
`;

await Bun.write("dist/serve.ts", entry);
const build = Bun.spawn(
  [
    "bun",
    "build",
    "--compile",
    "--aot",
    "--production",
    "--compile-autoload-dotenv",
    "dist/serve.ts",
    "--outfile=dist/app",
  ],
  { stdio: ["inherit", "inherit", "inherit"] },
);
process.exit(await build.exited);
