# The monorepo

All Md2Magic products in one [Rush](https://rushjs.io) repository. This page is for people (and AI sessions) who work on the move. It is not a page of the website.

Branch: `feat/rush-monorepo`. Nothing is pushed, merged, published, archived or changed in Cloudflare without a yes from the owner. The old repositories are only read.

## Status

| Step | State |
| --- | --- |
| 1 Plan | done |
| 2 Rush, with md2image and Md2Magic's own projects | next |
| 3 Move the other apps | |
| 4 Shared code | |
| 5 CI | |
| 6 Releases | |
| 7 Cloudflare | |
| 8 Things that must not break | |
| 9 Check everything | |
| 10 Report, and wait | |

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
| `apps/md2docs` | md2Docs | `md2docs` | `md2docx` |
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

## Decisions

- Node 22.23 on this computer; the repository allows 22.19 and newer 22 versions.
- Everything is installed from the public npm registry, as in the old lockfiles, and never from a registry of one computer.
