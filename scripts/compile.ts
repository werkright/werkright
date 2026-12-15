// Compiles dist/ into one binary. The Solid node server resolves its client dir
// next to the bundled module, which is /$bunfs inside a binary, so static files
// are embedded here and served before the SSR listener.
import { readdirSync } from 'node:fs';

const target = process.env.TARGET ?? 'bun-linux-x64';
const files = readdirSync('dist/client', { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile() && !/\.(br|gz)$/.test(entry.name))
  .map((entry) => `${entry.parentPath}/${entry.name}`.replace('dist/client/', ''));

const entry = `import { createServer } from 'node:http';
import { createListener } from './server/node.js';
${files.map((file, i) => `import f${i} from './client/${file}' with { type: 'file' };`).join('\n')}

const files = new Map([${files.map((file, i) => `['/${file}', f${i}]`).join(', ')}]);
const ssr = createListener({ static: false });

createServer(async (req, res) => {
  const pathname = new URL(req.url ?? '/', 'http://x').pathname;
  const embedded = files.get(pathname);
  if (!embedded || (req.method !== 'GET' && req.method !== 'HEAD')) return ssr(req, res);
  const file = Bun.file(embedded);
  res.writeHead(200, {
    'content-type': file.type,
    'content-length': file.size,
    'cache-control': pathname.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'public, max-age=3600',
  });
  res.end(req.method === 'HEAD' ? undefined : Buffer.from(await file.arrayBuffer()));
}).listen(Number(process.env.PORT ?? 3000), process.env.HOST, () => console.log('Listening on', process.env.PORT ?? 3000));
`;

await Bun.write('dist/serve.ts', entry);
const build = Bun.spawn(['bun', 'build', '--compile', '--minify', `--target=${target}`, 'dist/serve.ts', '--outfile=dist/werkright'], { stdio: ['inherit', 'inherit', 'inherit'] });
process.exit(await build.exited);
