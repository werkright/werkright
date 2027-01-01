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

const port = Number(process.env.PORT ?? 3000);
// \`app health\` is the container's health check, the image has no shell or curl.
if (process.argv.includes('health')) {
  const res = await fetch(\`http://127.0.0.1:\${port}/health\`).catch(() => null);
  process.exit(res?.ok ? 0 : 1);
}

// The other instance. While a deploy replaces one after the other, a page of one version may ask the other for its files.
const peer = process.env.WR_PEER_URL;
async function fromPeer(request, path) {
  if (!peer || !path.startsWith('/assets/') || request.headers.has('x-peer')) return null;
  const res = await fetch(peer + path, { headers: { 'x-peer': '1', 'accept-encoding': 'identity' } }).catch(() => null);
  return res?.ok ? res : null;
}

const server = Bun.serve({
  port,
  hostname: process.env.HOST,
  // Above the minute a sitemap may wait for the API (slowRead in src/server/sitemap.ts).
  idleTimeout: 90,
  routes: {
${files.map((file, i) => `    '/${file}': new Response(Bun.file(f${i}), { headers: { 'cache-control': '${cache(file)}' } }),`).join("\n")}
    '/health': new Response('ok'),
  },
  fetch: async (request) => (await fromPeer(request, new URL(request.url).pathname)) ?? handleRequest(request),
});
// Requests under way are answered before the container ends.
process.on('SIGTERM', () => void server.stop().then(() => process.exit(0)));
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
