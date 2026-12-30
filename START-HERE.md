---
app: md2docs
---
# Start here

Md2Magic shows one Markdown file from GitHub as a page with text, diagrams, slides and a spoken tour. This page is for people who want to change its code: the parts, one request from start to end, and where to find things.

## The main parts
<!-- covers: wrangler.jsonc -->

The hub is one Cloudflare Worker with a website and an API. Documents, slides and diagrams are drawn by three other apps, which have repositories and Workers of their own.

@summary: Everything arrives at one Worker. Its gateway looks at the address, and decides who answers.

```md2arch
direction right
browser "Browser" [icon: client]
group hub "The hub, one Worker" [icon: cloudflare] {
  gateway "Gateway | looks at the host name" [icon: lock]
  site "Website | React" [icon: react]
  api "API | NestJS" [icon: nestjs]
  store "Sessions | Durable Objects" [icon: storage]
}
apps "Three apps | documents, slides, diagrams" [icon: layers]
github "GitHub | files and versions" [icon: github]

1. browser -> gateway : every address
2. gateway -> site : pages
3. gateway -> api : /api
4. gateway -> apps : docs. slides. arch.
5. api -> store : who is it
6. api -> github : reads files
```

@note 1: A page, a question to the API and an address of one of the three apps all come to the same Worker.
@note 2: Pages of the website are files that the build made. The gateway adds the rules for the browser, such as where scripts may come from.
@note 3: What begins with slash API goes to the hub's own server code.
@note 4: Docs, slides and arch have a host name each. Those requests are handed on to the Worker of that app.
@note 5: The browser only holds a random number. Who it belongs to is kept in a Durable Object, encrypted.
@note 6: Files stay at GitHub. The hub reads them for the person who is signed in.

| Folder | What is in it |
| --- | --- |
| `apps/web` | The website: React, TanStack Router and Query, Tailwind |
| `apps/server` | The Worker: gateway, login and API |
| `apps/md2docs`, `apps/md2slides`, `apps/md2arch`, `apps/md2db`, `apps/md2api`, `apps/md2video`, `apps/md2image` | The other apps. Each is a website, a Worker and, for some, an extension and an npm package of its own |
| `apps/obsidian` | The Obsidian plugin, made from the sources of the website, md2db and md2api |
| `common` | What Rush needs: the versions of all packages, and the commands |
| `preview`, `check`, `explain` | Three GitHub Actions for pull requests, without a build |
| `skills`, `docs`, `examples` | Text for AI tools, the documentation, and files to try |
| `vscode-extension` | The VS Code extension. Its page is made from the sources of the website |

```quiz
You want to change how a slide looks. Where do you begin?
- [ ] In `apps/web`, since the page is shown there
- [x] In `apps/md2slides`
- [ ] In `apps/server`, which hands the page on
> The hub only gives the text to a frame of that app, and the app draws it.
```

## One request, from start to end
<!-- covers: apps/server/src/worker.ts, apps/server/src/gateway.ts, apps/server/src/hub.controller.ts, apps/web/src/components/file-view.tsx, apps/web/src/lib/canvas.ts -->

Someone who is signed in opens `docs/shop.md` of their repository. This is what happens until they see it.

@summary: The page asks the hub for a file. The hub finds out who is asking, gets the file from GitHub, and the browser takes it apart into topics.

```md2arch
direction right
page "File page" [icon: react]
gateway "Gateway" [icon: cloudflare]
api "Hub API" [icon: nestjs]
session "Session | a Durable Object" [icon: storage]
github "GitHub" [icon: github]
canvas "Topics | text, diagrams, slides" [icon: layers]

1. page -> gateway : asks for the file
2. gateway -> api
3. api -> session : cookie
4. api -> github : token
5. api -> page : text
6. page -> canvas : taken apart
```

@note 1: The page knows the repository and the path from its address. It asks the API for the text.
@note 2: The gateway sees that this is the hub's own address, and that the path begins with slash API.
@note 3: The API checks the names first. Then it looks up the session by the number in the cookie. A token that is about to end is renewed here.
@note 4: With the person's own token it asks GitHub. If they may not see the repository, GitHub says no, and the hub needs no rules of its own.
@note 5: Only the text goes back to the browser. The token never leaves the server.
@note 6: The browser takes the file apart by its headings. Each diagram and each deck goes to a frame of the app that draws it.

1. [The file page](apps/web/src/pages/file.tsx) reads the repository and the path from the address, and shows [the file view](apps/web/src/components/file-view.tsx).
2. [The worker](apps/server/src/worker.ts) starts everything and gives each request to [the gateway](apps/server/src/gateway.ts).
3. [The hub controller](apps/server/src/hub.controller.ts) answers `/api/repos/…/file`. `asUser` finds the session, and ends it when GitHub no longer accepts its token.
4. [The session](apps/server/src/user-session.ts) is one object for each signed-in browser.
5. [The GitHub service](apps/server/src/github.service.ts) is the only place that talks to GitHub for the API.
6. [`canvasOf`](apps/web/src/lib/canvas.ts) makes topics of the text, and [the topic cards](apps/web/src/components/topics.tsx) show them. Frames of the apps are in [embed.tsx](apps/web/src/components/embed.tsx).

A file of a public repository can also be opened at `/view`, without a login. Then [the browser gets it from GitHub itself](apps/web/src/lib/on-github.ts), and the API is not asked.

```quiz
Where is the check that someone may read a private repository?
- [ ] In the gateway
- [ ] In the hub controller
- [x] At GitHub, which is asked with that person's token
> The hub checks that the names are well formed. Whether the file may be read, GitHub decides.
```

## Run it
<!-- covers: apps/server/scripts/dev.mjs, .dev.vars.example -->

You need Node.js 22.19 or later.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev
```

Open <http://md2magic.localhost:3000>. The start page and `/view` work at once. To sign in, fill in `.dev.vars` as [the README](README.md) says. The three apps show as not running until you start them too.

Before a pull request, run the checks. They build and test what you changed, and what depends on it.

```bash
npm run rush -- typecheck --from git:origin/main && npm run rush -- test --from git:origin/main
```

## Where to change what
<!-- covers: apps/web/src/lib/doc-order.ts -->

| You want to | Look here |
| --- | --- |
| Add a page to the website | [router.tsx](apps/web/src/router.tsx), and the other pages beside [file.tsx](apps/web/src/pages/file.tsx) |
| Add an address to the API | [hub.controller.ts](apps/server/src/hub.controller.ts) |
| Teach the format a new kind of block | [canvas.ts](apps/web/src/lib/canvas.ts), and [quiz.ts](apps/web/src/lib/quiz.ts) as an example of one. Then tell AI tools in [llms-full.txt](apps/web/public/llms-full.txt) |
| Change what the tour says | [tour.ts](apps/web/src/lib/tour.ts) |
| Change the documentation | A file in `docs`. A new one also goes into [doc-order.ts](apps/web/src/lib/doc-order.ts) |
| Change a comment on pull requests | `lib.mjs` in `preview`, `check` or `explain` |
| Allow the browser to load from somewhere new | `hubCsp` in [gateway.ts](apps/server/src/gateway.ts). Ask first |

```quiz
You added `docs/teams.md`, and now the build stops. Why?
- [ ] The page needs a diagram
- [x] It is missing in `doc-order.ts`
- [ ] It has to be written in the website's code too
> The build refuses a page that is not in the list, so that none is forgotten.
```

## Good to know
<!-- covers: apps/server/src/session.ts, apps/server/src/config.ts -->

- **The GitHub token stays on the server.** Nothing may put it, or anything made from it, into a page. [CONTRIBUTING.md](CONTRIBUTING.md) has this and the other rules.
- **The apps get the login from the gateway.** It swaps the hub's cookie for the one that each app already reads, so all four Workers need the same `SESSION_SECRET`. See [session.ts](apps/server/src/session.ts).
- **Nothing of a file is stored.** Its versions are its commits at GitHub. Only shared files and pages with a short link are kept, encrypted, in [Durable Objects](apps/server/src/shared-file.ts).
- **Text from a file is never put in as HTML.** Someone else may have written it.
- **Merging to `main` puts it online.** Cloudflare builds and deploys each push.
- **Tests import the website's code directly,** such as `apps/web/src/lib/quiz.ts`. So logic goes into files in `lib` that need no browser.

```quiz
Signing in works in the hub, but an app says you are signed out. What is the first thing to check?
- [ ] Whether the browser blocks frames
- [x] Whether that app has the same `SESSION_SECRET`
- [ ] Whether GitHub is down
> The gateway encrypts the login for the app with this secret. With another one, the app can't read it.
```
