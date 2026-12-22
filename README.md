# werkright

The website of [werkright.com](https://werkright.com), a free job search with a salary or rate estimate on every listing.
Built with Solid 2, server rendered, in German and English.

The data comes from [werkright-api](https://github.com/werkright/werkright-api). The browser never talks to the API,
only this server does.

## Development

Needs [Bun](https://bun.sh) and a running API. The settings are in `.env`, your own go into `.env.local`.

```sh
bun install
bun run dev             # http://localhost:3000
```

Before a commit run `bun run format`, `bun run lint` and `bun run typecheck`. When an API endpoint changed, run
`bun run openapi` against the running API and commit `src/openapi.ts`. `bun run start` builds and runs the production
binary.

## License

AGPL-3.0-only.
