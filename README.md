# Md2Magic

One place and one GitHub login for [md2docs](https://github.com/moovendhan-v/md2Docs),
[md2slides](https://github.com/moovendhan-v/md2-slides) and [md2arch](https://github.com/moovendhan-v/md2arcch).

| Folder | What it is |
| --- | --- |
| `apps/web` | Landing page, login and dashboard: React, TanStack Router, Query and Table, shadcn/ui |
| `apps/server` | NestJS: the login, the hub's API, and the gateway to the products |
| `products/*` | The three products as git submodules, unchanged |
| `scripts` | Install, build and run everything together |

## Start

Needs Node.js 22.

```bash
npm install
```

```bash
npm run setup
```

```bash
cp .env.example .env
```

Create one [GitHub OAuth App](https://github.com/settings/developers) with the callback URL
`http://md2magic.localhost:3000/api/auth/github/callback`, and put its ID and secret in `.env` with a `SESSION_SECRET`
(`openssl rand -hex 32`). Without it everything runs, but nobody can sign in.

```bash
npm run build
```

```bash
npm start
```

Open <http://md2magic.localhost:3000>. Chrome, Edge and Firefox send `*.localhost` to your own computer. If your
browser does not, add `md2magic.localhost` and its `docs.`, `slides.` and `arch.` subdomains to your hosts file.

`npm run dev` starts everything with hot reload instead. `npm test` runs the server's tests.

## How it works

Everything is served from one port. The gateway looks at the host name:

| Address | Goes to |
| --- | --- |
| `md2magic.localhost:3000` | the hub |
| `docs.` / `slides.` / `arch.` below it | that product |

The products use fixed addresses such as `/app` and `/api/…`, so each needs a host of its own rather than a path.

**Login.** The hub signs in with GitHub and keeps one encrypted, httpOnly cookie for its domain. On the way to a product, the
gateway hands that session over in the cookie the product already reads. Sign-in and sign-out buttons inside the products
are answered by the hub, so signing out anywhere signs out everywhere. Pages that work without an account, such as share links, stay public.

**Phone remote.** On Cloudflare, md2slides runs it on a Durable Object. Here `apps/server/src/relay.ts` does the same job.

## Put it online

Point a domain and its three subdomains at the server, behind something that handles HTTPS and keeps the `Host` header. Then set
`PUBLIC_URL=https://md2magic.example.com` and add that address's callback URL to the OAuth App.

```bash
docker compose up --build -d
```

To keep other addresses for the products, set `DOCS_URL`, `SLIDES_URL`, `ARCH_URL` and `COOKIE_DOMAIN` (see `.env.example`).
They must point at this server too. `COOKIE_DOMAIN` sends the encrypted login to every site under that domain, so only use one whose sites you all trust.

AI generation in md2slides uses Workers AI on Cloudflare. Here, set `AI_BASE_URL`, `AI_API_KEY` and `AI_MODEL`.

## Update the products

```bash
npm run products:update
```

Then commit the new submodule versions. If a product changes its session cookie, update `PRODUCTS` in `apps/server/src/config.ts`.
