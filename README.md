# Md2Magic

**Plain text files become documents, slides, architecture diagrams, database docs and API docs.** One Markdown file can hold a whole system, and explain itself aloud. Free and open source. The files stay in your own GitHub repository.

[![One page with text, diagrams and slides. A tour explains a diagram step by step, and live traffic runs through another.](.github/media/demo.gif)](https://md2magic.cybertechmind.com/view?example=https)

[**Open this example**](https://md2magic.cybertechmind.com/view?example=https) (no login) · [Watch the film](https://youtu.be/2PVrCLR6hVQ) (3:30) · [Website](https://md2magic.cybertechmind.com) · [Documentation](https://md2magic.cybertechmind.com/docs) · [VS Code extension](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2magic)

[![Take a tour](https://md2magic.cybertechmind.com/_md2magic/badge.svg)](https://md2magic.cybertechmind.com/view?repo=moovendhan-v/Md2Magic&file=examples/notification-system.md&tour) ← Put a badge like this into your own README: [how it works](https://md2magic.cybertechmind.com/docs/github)

## What you get

- **A page from plain text.** The text, the diagrams and the slides of a subject are in one file, by topic, with every version from Git.
- **Take a tour.** A natural voice reads the page and walks through each diagram, step by step. The voice is made in your browser, so there is no server to pay for.
- **Ask what they remember.** Put questions into the file, and readers answer them after the tour. [How to write them](https://md2magic.cybertechmind.com/docs/file-format)
- **Run a runbook.** One step at a time in large text, with your values in every command, only what is for your Mac, Windows or Linux computer, and the timeline at the end. `npx -y @cybertechmind/md2magic run README.md` adds a button that runs each command. [Open an example](https://md2magic.cybertechmind.com/view?example=runbook-postgres-connections) · [How to write one](https://md2magic.cybertechmind.com/docs/runbooks)
- **Remember why.** Write down a decision beside the diagram, and click a box to see why it is there. ADR files work too. [How to write them](https://md2magic.cybertechmind.com/docs/file-format)
- **Download the tour as a video.** Wide, square or tall for Shorts and Reels, with the voice, subtitles and music that is free to use. The whole file, one topic, or one video for each topic in one go. It is made in your browser (Chrome or Edge on a computer). Nothing is uploaded.
- **Diagrams from your code.** Drop a `docker-compose.yml`, Kubernetes manifests or Terraform files, and get a first diagram to change. Drop an OpenAPI file, and see in which order to make the calls. They are read in your browser and uploaded nowhere. [Try it](https://md2magic.cybertechmind.com/view?from=code)
- **Live traffic.** Send requests through a diagram, press **Rush**, and see what fills up and what scales.
- **What breaks if this goes down?** Click a box to switch it off, and see what stops, what waits and what still works. It follows from the arrows of the diagram. [The rules](https://md2magic.cybertechmind.com/docs/present)
- **A preview on every pull request.** A GitHub Action links to the changed pages, with the changed topics marked. [Add it](https://md2magic.cybertechmind.com/docs/github)
- **Is this still true?** Another Action finds the topics that describe code a pull request changes, and asks about them. [Add it](https://md2magic.cybertechmind.com/docs/docs-check)
- **Where do I start?** A third Action puts the files of a pull request in a good order to read. With your own AI, a pull request or a whole repository gets a tour. [How it works](https://md2magic.cybertechmind.com/docs/explain)
- **In more than one language.** Put `page.de.md` beside `page.md`, and readers can change the language and stay at the same topic. The tour uses a voice of their device. [How](https://md2magic.cybertechmind.com/docs/file-format)
- **No lock-in.** It is Markdown in your repository. Without Md2Magic, you can still read it.
- **Made for AI tools.** They only have to write a text file. There is a skill, an MCP server and an `llms.txt`.

## Try it

**In the browser:** [paste any Markdown](https://md2magic.cybertechmind.com/view). It stays on your computer. Or [sign in with GitHub](https://md2magic.cybertechmind.com) to open the files of your repositories.

**In Claude Code:** run this once, then ask "Teach me how Kafka works". The answer opens as a page with a tour.

```bash
mkdir -p ~/.claude/skills/md2magic && curl -sS https://md2magic.cybertechmind.com/skill.md -o ~/.claude/skills/md2magic/SKILL.md
```

**In VS Code:** see your file as a page while you type.

```bash
code --install-extension moovendhan-the-cybertechmind.md2magic
```

**In Obsidian:** open the files of your vault as pages, with [the plugin](https://github.com/moovendhan-v/md2magic-obsidian).

## The apps

Each part has an editor of its own, which also works alone. Md2Magic is one place and one GitHub login for all of them, and runs on Cloudflare Workers.

| App | Makes |
| --- | --- |
| [md2docs](https://github.com/moovendhan-v/md2Docs) | Word, PDF and HTML documents |
| [md2slides](https://github.com/moovendhan-v/md2slides) | Slides, with a presenter view |
| [md2arch](https://github.com/moovendhan-v/md2arch) | Architecture diagrams, flowcharts, data models and sequences |
| [md2db](https://github.com/moovendhan-v/md2db) | Pages that say why each table of a database is there |
| [md2api](https://github.com/moovendhan-v/md2api) | API docs from an OpenAPI or Swagger file, with a warning when a change can break apps |
| [md2video](https://github.com/moovendhan-v/md2video) | An animated video with a voice from one Markdown file, made in the browser |
| [md2image](https://github.com/moovendhan-v/md2image) | Posts, carousels, infographics and thumbnails from one Markdown file or a blog post |

To plan the work itself, there is [TaskFlow](https://taskflow.cybertechmind.com/): boards, sprints and docs for a team, which you host yourself. [How to run it](docs/taskflow.md).

## One file, one canvas

Opening a Markdown file from the dashboard shows all of it on one page: its text, its diagrams, its slides and its quizzes, by topic.

Try it with [`examples/online-shop.md`](examples/online-shop.md): a document, a diagram that explains itself aloud and takes live traffic, slides with speaker notes, and an older version to compare with. For a larger one, open [`examples/notification-system.md`](examples/notification-system.md): a notification system for 500 million messages a day, from the whole picture down to one worker, with thirteen slides.

````md
# Notifications

## ECS architecture

@summary: The API answers right away, and the workers send.

```md2arch
api -> queue: job
queue -> workers
```

## SMS notifications

```md2slides
# Why a queue
---
## What we gain
- Nothing is lost
```
````

- **Topics** are the headings below the title. The list beside the canvas shows which have text, slides or diagrams, and searches all of it.
- **Versions** are the file's commits on GitHub. Any of them can be opened, and what a commit changed can be seen as it was before and after.
- **Present** and **Live traffic** open slides and diagrams over the whole window.

The apps draw their own parts, in frames of their `/embed` pages (`apps/web/src/components/embed.tsx`). They are given that part's text and nothing
else. A file is taken apart in `apps/web/src/lib/canvas.ts`. GitHub keeps every version, so nothing is stored here.

## For AI tools

An AI tool only needs to write the Markdown file. What it has to know is on the website:

| Address | What it is |
| --- | --- |
| `/llms.txt` | Where everything is |
| `/llms-full.txt` | The file format, with a complete example. A test takes this example apart, so it stays right |
| `/llms-docs.txt`, `/docs/<page>.md` | The documentation as plain text, made from `docs` by the build |
| `/utcp.json` | A [UTCP](https://utcp.io) manual: read the formats, search slide templates and check slides over HTTP, without a key |

No tool looks these up by itself. **Copy for AI** beside a file copies a request that points to them. To have coding agents know it always, put
this into the `AGENTS.md` (Codex, Cursor and others) or `CLAUDE.md` (Claude Code) of the repository with your documentation:

```md
Documentation is written as Md2Magic files: one Markdown file holds the text, the architecture diagrams and the slides of a subject.
Read https://md2magic.cybertechmind.com/llms-full.txt before you write or change one.
```

## What is in this repository

New here? [Start here](START-HERE.md) shows the parts, and follows one request through the code.

| Folder | What it is |
| --- | --- |
| `apps/web` | Landing page, login and dashboard: React, TanStack Router and Query, shadcn/ui |
| `apps/server` | The Worker: NestJS for the login and the hub's API, and the gateway to the products |
| `apps/md2docs`, `apps/md2slides`, `apps/md2arch`, `apps/md2db`, `apps/md2api`, `apps/md2video`, `apps/md2image` | The other apps. Each is a website, a Worker and, for some, an extension and an npm package of its own |
| `apps/obsidian` | The Obsidian plugin, made from the sources of the website, md2db and md2api |
| `preview`, `check`, `explain` | The three GitHub Actions for pull requests |
| `vscode-extension` | The VS Code extension: the page of a file, made from the same sources as the website. It also installs the extensions of the three products |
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
| `md2docx`, `md2-slides`, `md2arcch` | the same one | from step 1 | from step 1 |

All four must have the **same** `SESSION_SECRET`, or the products don't accept the hub's login. Changing it signs out
everyone who is signed in to that product now.

To keep signing in at the products' own domains as well, add each one's callback to the OAuth App's redirect URIs,
such as `https://md2slides.cybertechmind.com/api/auth/github/callback`.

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

The products show as "not running" until you start them too: build one, such as `npm run rush -- build --to md2docs`, and run `npx wrangler dev`
in its folder, with the same `SESSION_SECRET`. The hub finds it by its Worker's name.

`npm run rush -- test --only @md2magic/server` runs the Worker's tests in Cloudflare's runtime. [The repository](docs/monorepo.md) has the other commands.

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

If a product doesn't accept the login, the dashboard says so: its `SESSION_SECRET` is not the hub's.

**App switcher.** For people who are signed in, the gateway puts a small button into the top left corner of the products, where they have a `data-md2magic-slot`
(`apps/web/public/_md2magic/switcher.js`). A page without that place gets none. It leads to the other products and back to the dashboard, to the repository the page was opened from.
Its names, colours and order are the same as in the dashboard's top bar (`apps/web/src/components/app-nav.tsx`).

**Tokens.** Signing out deletes the session and revokes its token on GitHub. With "Expire user access tokens" on in the GitHub
OAuth App, the hub renews tokens by itself. Products opened at their own domains don't, so people sign in there again when a token expires.

**If a page has an XSS hole,** its script cannot read the token or the cookie. It can still act as the user in that app while
the page is open. It gets no session in the other apps, because the gateway drops it from requests that another app makes.

**Other addresses.** Change `routes` and `PUBLIC_URL` in `wrangler.jsonc`. For products that are not at `docs.`, `slides.` and `arch.` below the hub, add
`DOCS_URL`, `SLIDES_URL`, `ARCH_URL` and `COOKIE_DOMAIN` to `vars`. `COOKIE_DOMAIN` sends the session cookie to every site under that domain, so only use one whose sites you all trust.

## The products

If a product changes its session cookie, update `PRODUCTS` in `apps/server/src/config.ts`.

**Workspace.** The dashboard lists the Markdown files of a repository with the app each one is for. A file can say so itself:

```markdown
---
app: md2slides
---
```

`md2docs`, `md2slides` and `md2arch` are known. Without a tag, the app is guessed from the content and the folder
(`apps/server/src/files.ts`). Files open through a link that every product understands: `?repo=owner/name&file=path/to/file.md`. Without `file` it
starts something new in that repository, and md2docs and md2slides also take `&diagram=path/to/picture.svg` to start with a diagram.

**Diagrams.** md2arch saves a picture beside each diagram's file. md2docs and md2slides insert that picture as a normal image, so it
also shows on GitHub, and link back to the diagram with "Edit in md2arch".

The dashboard draws its thumbnails itself, from the first 600 characters of each file. The names of the last eight files opened from it
are kept in the browser's `localStorage` until signing out.

## Licence

[MIT](LICENSE). The apps in `apps/` have their own licence files. Names, logos and icons of other companies belong to them, and their own terms apply. A voice is saved as MP3 by [lamejs](https://github.com/shijinyu/lamejs) (LGPL-3.0), which the website loads as a file of its own.
[How to contribute](CONTRIBUTING.md) and [how to report a security problem](SECURITY.md).
