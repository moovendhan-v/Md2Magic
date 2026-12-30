# The monorepo

All Md2Magic products in one [Rush](https://rushjs.io) repository. This page is for people (and AI sessions) who work on the move. It is not a page of the website.

Branch: `feat/rush-monorepo`. Nothing is pushed, merged, published, archived or changed in Cloudflare without a yes from the owner. The old repositories are only read.

## Status

| Step | State |
| --- | --- |
| 1 Plan | done |
| 2 Rush, with md2image and Md2Magic's own projects | done |
| 3 Move the other apps | md2video, md2db, md2api, md2arch, md2docs, md2slides, obsidian done. The submodules are gone |
| 4 Shared code | done |
| 5 CI | written and checked with actionlint. It has not run on GitHub: that needs a push |
| 6 Releases | written. Packing, starting and comparing with npm is done here. Publishing needs the owner's clicks |
| 7 Cloudflare | written: [CLOUDFLARE.md](../.github/CLOUDFLARE.md). Nothing is changed in Cloudflare |
| 8 Things that must not break | done here. The mirror workflow for md2magic-obsidian is ready in `apps/obsidian/mirror`, not pushed |
| 9 Check everything | done on a Mac from a fresh clone: install, build, typecheck, 1,152 tests, all dry runs, all apps in a browser. On Linux only md2image was tried: one of its tests needs Chrome, and md2slides was not built there |
| 10 Report, and wait | reported on 2026-12-30. Next: the owner says yes to the push. The notes for the old repositories are in `.github/moved`, not pushed |

## Folders

| Folder | From | Rush project | Worker |
| --- | --- | --- | --- |
| `apps/web` | stays | `@md2magic/web` | part of `md2magic` |
| `apps/server` | stays | `@md2magic/server` | `md2magic` |
| `packages/mcp` | stays | `@cybertechmind/md2magic` | |
| `vscode-extension` | stays | `md2magic` | |
| `apps/md2image` | md2image | `md2image` | `md2image` |
| `apps/md2video` | md2video | `md2video` | `md2video` |
| `apps/md2db` | md2db | `md2db` | `md2db` |
| `apps/md2api` | md2api | `md2api` | `md2api` |
| `apps/md2arch` | md2arch | `md2arch` | `md2arcch` |
| `apps/md2docs` | md2Docs | `md2docs`, and its extension `md-to-docs` | `md2docx` |
| `apps/md2slides` | md2slides | `md2-slides` | `md2-slides` |
| `apps/obsidian` | md2magic-obsidian | `md2magic-obsidian` | |
| `packages/ui`, `packages/core` | new, step 4 | `@md2magic/ui`, `@md2magic/core` | |

The packages and extensions inside an app (`apps/md2db/packages/md2db`, `apps/md2db/vscode-extension` and so on) are built from the sources of that app, so they stay in it and belong to its Rush project.

TaskTracker and the portfolio stay outside.

## Imported from

`git subtree add` without `--squash`, from `main` at these commits (checked against GitHub on 2026-12-30):

| Repository | Commit |
| --- | --- |
| Md2Magic (start of the branch) | `d01d66e` |
| md2image | `db5187e` |
| md2video | `6d712bb` |
| md2db | `99b4b05` |
| md2api | `18f9f26` |
| md2arch | `89087ea` |
| md2Docs | `7b4e64f` |
| md2slides | `68adaf3` |
| md2magic-obsidian | `7c59cd0` |

A change made in an old repository after that is brought over with `git subtree pull --prefix apps/NAME URL main`.

## Published versions on 2026-12-30

| npm | Published | In the old repository |
| --- | --- | --- |
| `@cybertechmind/md2magic` | 0.1.6 | 0.1.6 |
| `@cybertechmind/md2magic-db` | 0.1.2 | 0.1.2 |
| `@cybertechmind/md2magic-api` | 0.1.2 | 0.1.2 |
| `@cybertechmind/md2magic-video` | 0.1.11 | 0.1.11 |
| `@cybertechmind/md2magic-image` | 0.1.3 | 0.1.3 |
| `@cybertechmind/md2magic-arch` | 0.1.3 | 0.1.3 |
| `@cybertechmind/md2magic-slides` | **0.2.51** | 0.2.0 |
| `@cybertechmind/md2slides-react` | **0.1.38** | 0.1.2 |

| VS Code | Published | In the old repository |
| --- | --- | --- |
| `md-to-docs` (md2docs) | 0.8.0 | 0.8.0 |
| `md2slides` | **0.3.51** | 0.3.0 |
| `md2arch` | 0.2.0 | 0.2.0 |
| `md2db` | 0.1.0 | 0.1.0 |
| `md2api` | 0.1.0 | 0.1.0 |
| `md2magic` (the pack) | 0.3.1 | 0.3.1 |

## Risks

| Risk | What we do |
| --- | --- |
| md2Docs runs `terraform apply -auto-approve` on every push to main that touches `terraform/`. The merge would be such a push. | In the monorepo Terraform never applies on a push. |
| md2slides releases by itself whenever a build differs from npm, and raises the version alone. The merge would publish three things. | Only a version that a person raised is released, and the merge raises none above what is published. |
| The old repositories call `npm-package.yml@main` of Md2Magic, and other people's repositories call `check`, `explain` and `preview`. | Those files keep their addresses, inputs and behaviour. |
| A deployment removes every domain that is not in the `wrangler.jsonc`. | Names, routes and bindings are not touched. |
| The website refuses any file in `docs/` that is not in its list of pages. | It leaves out this one page. |
| pnpm finds dependencies that were never declared. | Declared in the project that uses them, at the version of the old lockfile. No hoisting. |
| A new lockfile could raise versions. | Versions are taken over from the old npm lockfiles, and compared afterwards. |
| React 18 and 19, Next.js, TypeScript 5 and 6, Tailwind 3 and 4 together. | Each project keeps its own. Rush does not ask for the same version everywhere. |
| Links with the old addresses (`raw.githubusercontent.com`, `cdn.jsdelivr.net`). | An old repository goes on serving its files while it exists, also archived. Links that must follow new files are changed. |

## The way back

| Step | How |
| --- | --- |
| 2 to 8, before the merge | Each step is its own commit: `git revert` it, or leave the branch. Main and the live sites know nothing of it. |
| After the merge | `git revert -m 1 MERGE` on main. The old repositories still have everything, so their Workers and workflows can be used again. |
| npm | Set the Trusted Publisher of the package back to the old repository. A published version stays: publish a higher one. |
| VS Code | Set trusted publishing back to the old repository. |
| Cloudflare | Connect the Worker to its old repository again, or choose an earlier deployment under Deployments → Rollback. Names, domains and secrets belong to the Worker, so they stay. |

## Every day

```bash
npm run rush install
npm run rush build
npm run rush test
npm run rush typecheck
```

With `npm install -g @microsoft/rush` it is only `rush install` and so on. One project and what it needs: `rush build --to md2image`. What depends on it: `--from`. `rush test --verbose` shows the output of the tests. In a folder, `rushx NAME` runs one script of its `package.json`.

A new dependency: write it into the `package.json` of the project that imports it, then `rush update`, and commit the lockfile.

## Decisions

- **Versions.** Rush 5.183.0, pnpm 10.34.10 (what newer ones changed in their settings, Rush does not write yet). Node 22.19 or newer, or 24, which the npm releases use.
- **Registry.** Everything comes from the public npm registry, as in the old lockfiles, and never from a registry of one computer (`common/config/rush/.npmrc`).
- **Lockfile.** Made with `pnpm import` from the nine old npm lockfiles, so that direct and indirect dependencies have the versions they had. pnpm keeps one set of dependencies for one version of a package, so where two old lockfiles had different patches below the same one, all have the newer. That changed one thing in a built app: Md2Magic's page reader has `inline-style-parser` 0.2.11, as md2db and md2api had already, and not 0.2.10.
- **An odd line in md2Docs' old lockfile:** its extension's lockfile says `asynckit` 0.6.0 and `xml2js` 0.6.0, but the addresses and checksums are those of 0.4.0 and 0.5.0. These were installed before, and are now.
- **md2slides' patch of web-llm** was a script that changed `node_modules` after each install. It is now `common/pnpm-patches`, with the same change: pnpm applies it, and no shared file is edited in place.
- **Screen tests of md2slides** have pictures from Linux. Checked with the browser of `mcr.microsoft.com/playwright:v1.63.0-noble` against the servers on this computer: all pass but the line with the arrows in the presenter, which that image draws with another font. The live site gives the same difference there, and the new build and the live site are the same to the pixel.
- **`autoInstallPeers` is `false`, written down.** Left out, Rush saved a lockfile that a clean install refused.
- **`zod` below the `shadcn` command** is 3.25.76 for all it uses. md2slides itself has 4.6.6 as before.
- **Shared, as sources:** `packages/core` (`smooth`, and `fresh`, a Vite plugin that puts `fresh.js` beside the page) and `packages/ui` (`button`, `page-buttons`, `page-tour`) for md2db, md2api, md2video and md2image; the website takes `fresh` too. After each part, the builds were the same as before, byte for byte.
- **Not shared, on purpose:** `tour.tsx` is the same file in md2arch, md2slides and md2docs, but they have React 19.3, 19.1 and 18.3, and different versions of the icons and Tailwind. A shared package has one version of each, so sharing it would mean upgrades. `about.tsx` and `repo.ts` differ in each app. The website's own `button.tsx` is the same, but it has another version of `radix-ui`.
- **CI.** `ci.yml` asks `common/scripts/changed.mjs` what to check. The job `checked` is the one to require for `main`. Pull requests that change `common/` or `rush.json` check everything. The tests of `apps/server` read sources of md2arch and md2docs, so they run for these too. This is not a dependency in `package.json`: then each deploy of the website would build both apps.
- **Releases.** `.github/PUBLISHING.md`. md2slides gave its packages a new version by itself after each change, and `package.json` stayed behind: 0.2.0 here, 0.2.51 on npm. The numbers are now those of npm and the Marketplace, and a version is raised by hand as for all others. If md2slides' old repository publishes again before the merge, take over its new numbers.
- **Not taken over:** the tokens `VSCE_PAT` and `OVSX_PAT` of md2slides' workflow. No extension of ours is on Open VSX, so nothing is lost.
- **Terraform of md2docs** ran `apply` after each push to `main` that touched `terraform/`. Here it only runs by hand, and `plan` is the default. A pull request checks the files without secrets.
- **Links** go to Md2Magic, except these, which go on working as long as the old repositories exist (archived is fine, deleted is not):
  - `moovendhan-v/md2Docs@main` (the GitHub Action) and `npx github:moovendhan-v/md2Docs`: `npx` can't run a folder of a repository, and other people's workflows use the address. They get what the old repository holds, so a fix for them has to go there too. The newest Action is also at `moovendhan-v/Md2Magic/apps/md2docs@main`.
  - Pictures and the film on `cdn.jsdelivr.net`. jsDelivr has a size limit for repositories, and this one has 148 MB. Whether it would refuse it could not be found out before the merge.
  - The example of md2api (`moovendhan-v/md2api`, `examples/parcels.yaml`) and the first link under *Open* in md2db and md2api. md2api shows the earlier versions of that file, and GitHub finds these only under the old address.
  - `claude plugin install md2slides --marketplace moovendhan-v/md2slides`. The same plugin is in `.claude-plugin/marketplace.json` here.
- **TaskTracker** reads the templates of md2slides from `https://raw.githubusercontent.com/moovendhan-v/md2-slides/main`. That goes on working, but gets no new templates. To change there: the default of `MD2SLIDES_SOURCE_URL` in `apps/api/src/config/env.schema.ts` (and the variable, where it is set), the default in `apps/api/scripts/sync-md2slides.mjs`, both to `https://raw.githubusercontent.com/moovendhan-v/Md2Magic/main/apps/md2slides`, and `REPO` in `apps/web/src/modules/documents/components/md2slides-community.tsx`.
- **Obsidian.** The version is counted in the mirror, as Obsidian reads it there. `apps/obsidian/mirror/README.md` says how to change it over.
- **Commands.** `build` is cached. `test` and `typecheck` always run. The extensions are tried in a real VS Code with `rush vscode:test`.
- **`packages/mcp` and the website.** The command holds a page built from the sources of the website, and the website served the packed command. `apps/server/scripts/assets.mjs` now puts both together in `apps/server/assets`, which is what the Worker serves. So there is no circle, and the addresses are the same.
- **The top `package.json`** has shortcuts only. `npm run build` there still builds what `wrangler.jsonc` deploys, so the Worker `md2magic` can be built the old way until its settings are changed.
- **The same as before?** Each build was compared with its live website, file by file, without the hashes in file names. What differs is listed here: Md2Magic's page reader, because of the two patches above.
- **Next.js and OpenNext** look for a lockfile to find the root of a repository. `common/scripts/next-root.mjs` puts an empty `pnpm-lock.yaml` there before a build. It is only a mark and not committed.
- **Declared now, was missing:** `esbuild` in `apps/server` (its tests bundle md2arch's parser). `playwright` and `wrangler` in `apps/md2docs`. The React types that `next` 16.2, `lucide-react` 0.454 and `react-icons` use (`globalPackageExtensions` in `common/config/rush/pnpm-config.json`): with them, md2docs passes a type check, which it did not have before.
