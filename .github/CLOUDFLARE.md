# Cloudflare

Eight Workers, one repository. Names, domains, secrets and service bindings stay: they belong to the Worker and to its `wrangler.jsonc`, not to the Git connection. Only the settings under **Settings → Build** change. The facts about Cloudflare are from its [documentation](https://developers.cloudflare.com/workers/ci-cd/builds/) in December 2026. A Worker has one connection for `main`, so the old one has to go before the new one can be made.

## md2magic

It is connected to this repository already, so the merge builds it. **Change the deploy command before the merge.** It works with the old and with the new `main`.

| Setting | Value |
| --- | --- |
| Root directory | `/` |
| Build command | `npm run build` (as before) |
| Deploy command | `npm run deploy` (before: `npx wrangler deploy`, which would now download the newest wrangler instead of ours) |
| Preview command | `npm run preview`, only after the merge |
| Build watch paths, include | `apps/web/*`, `apps/server/*`, `packages/mcp/*`, `packages/core/*`, `docs/*`, `skills/*`, `examples/*`, `LICENSE`, `wrangler.jsonc`, `package.json`, `common/config/*`, `common/pnpm-patches/*`, `common/scripts/install-run*`, `rush.json` |
| Build watch paths, exclude | `apps/server/test/*`, `docs/monorepo.md` |

Cloudflare's own install does no harm here: the top `package.json` has no dependencies.

## The other seven

The same for all of them:

| Setting | Value |
| --- | --- |
| Git repository | `moovendhan-v/Md2Magic`, branch `main` |
| Build command | `node ../../common/scripts/website.mjs` |
| Deploy command | `npx wrangler deploy` (it finds the version of the lockfile in the app's folder). For `md2arcch` and `md2-slides`: `OPEN_NEXT_DEPLOY=true npx wrangler deploy`, or wrangler hands over to OpenNext, which looks for a `pnpm` that Cloudflare doesn't have. OpenNext's own step only fills a cache that these two don't use |
| Build variable | `SKIP_DEPENDENCY_INSTALL` = `1`. Without it, Cloudflare runs `npm install` in the app's folder, and npm can't read `workspace:*` |
| Build variable | `NODE_VERSION` = `22` |

Different for each. All of them also include SHARED: `common/config/*`, `common/pnpm-patches/*`, `common/scripts/install-run*`, `common/scripts/website.mjs`, `rush.json`.

| Worker | Root directory | Include, besides SHARED | Exclude |
| --- | --- | --- | --- |
| `md2image` | `apps/md2image` | `apps/md2image/*`, `packages/ui/*`, `packages/core/*` |  |
| `md2video` | `apps/md2video` | `apps/md2video/*`, `packages/ui/*`, `packages/core/*` |  |
| `md2db` | `apps/md2db` | `apps/md2db/*`, `packages/ui/*`, `packages/core/*` | `apps/md2db/vscode-extension/*` |
| `md2api` | `apps/md2api` | `apps/md2api/*`, `packages/ui/*`, `packages/core/*` | `apps/md2api/vscode-extension/*` |
| `md2arcch` | `apps/md2arch` | `apps/md2arch/*`, `common/scripts/next-root.mjs` | `apps/md2arch/vscode-extension/*` |
| `md2docx` | `apps/md2docs` | `apps/md2docs/*`, `common/scripts/next-root.mjs` | `apps/md2docs/vscode-extension/*` |
| `md2-slides` | `apps/md2slides` | `apps/md2slides/*`, `common/scripts/next-root.mjs` | `apps/md2slides/vscode-extension/*` |

Build variables and secrets that a Worker has now stay as they are, unless Cloudflare asks for them again when you connect the new repository.

## What triggers what

- A change in one app builds that app alone. A change in `packages/ui` builds md2image, md2video, md2db and md2api.
- **A new dependency in one app changes the one lockfile, so it builds all eight.** With one build at a time they wait for each other. Put dependency updates together in one pull request.
- Cloudflare ignores the watch paths when a push has 20 commits or more, or 3,000 files or more. Then every connected Worker builds. Merge such pull requests with *Squash and merge*. The migration itself is the exception: it needs *Create a merge commit*, or the history of the apps is lost. At that moment only md2magic is connected here.
- Builds of other branches use the same minutes. Leave them on only for the Workers whose previews you look at.

## Change over, one Worker at a time

Done on 31 December 2026 for all seven. This stays here for a new Worker, and for the way back.

1. Write down or photograph **Settings → Build** of the Worker.
2. Disconnect the old repository and connect `moovendhan-v/Md2Magic`. This doesn't touch the running website.
3. Enter the settings above and start a build.
4. Look at the front page, the editor and, for md2docs, md2slides and md2arch, the sign-in with GitHub.
5. Go on with the next one: md2image, md2video, md2db, md2api, md2arcch, md2docx, md2-slides.

**Back:** *Deployments → Rollback* brings the old website back at once. Then connect the old repository again, as long as it exists: root directory `/`, `npm run build`, `npx wrangler deploy`, no variables.
