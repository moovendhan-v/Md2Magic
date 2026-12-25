# Md2Magic

One place and one GitHub login for [md2docs](https://github.com/moovendhan-v/md2Docs),
[md2slides](https://github.com/moovendhan-v/md2-slides) and [md2arch](https://github.com/moovendhan-v/md2arcch). Runs on Cloudflare Workers.

| Folder | What it is |
| --- | --- |
| `apps/web` | Landing page, login and dashboard: React, TanStack Router, Query and Table, shadcn/ui |
| `apps/server` | The Worker: NestJS for the login and the hub's API, and the gateway to the products |
| `products/*` | The three products as git submodules, unchanged. Each is deployed from its own repository |
| `wrangler.jsonc` | Addresses, and the connections to the products' Workers |

## Put it online

Cloudflare builds and deploys every push to `main` (build command `npm run build`, deploy command `npx wrangler deploy`).
The deploy also creates the addresses listed under `routes` in `wrangler.jsonc`, with their DNS records and certificates.

Once, before people can sign in:

1. Create a [GitHub OAuth App](https://github.com/settings/developers) with the callback URL
   `https://md2magic.cybertechmind.com/api/auth/github/callback`.
2. Make one session secret with `openssl rand -hex 32`.
3. In the Cloudflare dashboard, under each Worker's *Settings → Variables and Secrets*, set:

| Worker | `SESSION_SECRET` (secret) | `GITHUB_CLIENT_ID` (text) | `GITHUB_CLIENT_SECRET` (secret) |
| --- | --- | --- | --- |
| `md2magic` | the new one | from step 1 | from step 1 |
| `md2docx`, `md2-slides` | the same one | keep | keep |
| `md2arcch` | the same one | from step 1 | from step 1 |

All four must have the **same** `SESSION_SECRET`, or the products don't accept the hub's login. Changing it signs out
everyone who is signed in to that product now.

## Run it on your computer

Needs Node.js 22.19 or later.

```bash
npm install
```

```bash
cp .dev.vars.example .dev.vars
```

```bash
npm run dev
```

Open <http://md2magic.localhost:3000>. Chrome, Edge and Firefox send `*.localhost` to your own computer. If your browser does not,
add `md2magic.localhost` and its `docs.`, `slides.` and `arch.` subdomains to your hosts file.

The products show as "not running" until you start them too: build one in its own repository and run `npx wrangler dev`
there, with the same `SESSION_SECRET`. The hub finds it by its Worker's name.

`npm test` runs the Worker's tests in Cloudflare's runtime. It needs the submodules: `git submodule update --init`.

## How it works

The gateway looks at the host name:

| Address | Goes to |
| --- | --- |
| `md2magic.cybertechmind.com` | the hub |
| `docs.` / `slides.` / `arch.` below it | that product's Worker, through a service binding |

The products use fixed addresses such as `/app` and `/api/…`, so each needs a host of its own rather than a path.
Their own domains keep working as before, with their own login.

**Login.** The hub signs in with GitHub and keeps the token on the server, encrypted, in a Durable Object per session. The browser gets
an httpOnly cookie with a random session id and nothing else. On the way to a product, the gateway swaps that id for the
session cookie the product already reads. Sign-in and sign-out buttons inside the products
are answered by the hub, so signing out anywhere signs out everywhere. Pages that work without an account, such as share links, stay public.

**Tokens.** Signing out deletes the session and revokes its token on GitHub. The tokens of a GitHub *OAuth App* do not expire, so
there is nothing to refresh. To have tokens that last 8 hours, register a *GitHub App* with "Expire user authorization tokens"
on and use its client ID and secret: the hub then renews them by itself. A GitHub App only sees repositories it is installed
on, and needs read and write access to contents and pull requests.

**If a page has an XSS hole,** its script cannot read the token or the cookie. It can still act as the user in that app while
the page is open. It gets no session in the other apps, because the gateway drops it from requests that another app makes.

**Other addresses.** Change `routes` and `PUBLIC_URL` in `wrangler.jsonc`. For products that are not at `docs.`, `slides.` and `arch.` below the hub, add
`DOCS_URL`, `SLIDES_URL`, `ARCH_URL` and `COOKIE_DOMAIN` to `vars`. `COOKIE_DOMAIN` sends the session cookie to every site under that domain, so only use one whose sites you all trust.

## Update the products

```bash
npm run products:update
```

Then commit the new submodule versions. This does not deploy them. If a product changes its session cookie, update `PRODUCTS` in `apps/server/src/config.ts`.
