# Contributing to Md2Magic

Thanks for helping. All apps are in this repository: the login, the dashboard and the canvas in `apps/web` and `apps/server`, and
each other app in its own folder, such as `apps/md2slides`. [The repository](docs/monorepo.md) lists the folders and the commands.

[Start here](START-HERE.md) shows how the code works, with a tour.

## Set it up

See [Run it on your computer](README.md#run-it-on-your-computer). There is one install for all apps:

```bash
npm run rush -- install
```

## Before you open a pull request

```bash
npm run rush -- typecheck --from git:origin/main && npm run rush -- test --from git:origin/main
```

- The GitHub token never leaves the server. Nothing may put it, or anything made from it, into a page or into browser storage.
- What the server does is tested in `apps/server/test`, in Cloudflare's own runtime.
- A change to the file format also belongs in `apps/web/public/llms-full.txt`, which AI tools read.

## Pull requests

- One change in each pull request. Say what was wrong or missing, and how you tried your change.
- Add a picture for anything that can be seen, in light and dark.
- For something large, open an issue first, so that no work is lost.
- Leave out secrets, private data, and pictures you may not share.

Your contribution is published under the [MIT licence](LICENSE), like the rest.
