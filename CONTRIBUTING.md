# Contributing to Md2Magic

Thanks for helping. This repository is the login, the dashboard and the canvas. Documents, slides and diagrams are made in their own repositories,
and changes to them go there: [md2docs](https://github.com/moovendhan-v/md2Docs), [md2slides](https://github.com/moovendhan-v/md2-slides) and
[md2arch](https://github.com/moovendhan-v/md2arcch).

[Start here](START-HERE.md) shows how the code works, with a tour.

## Set it up

See [Run it on your computer](README.md#run-it-on-your-computer). The tests need the submodules:

```bash
git submodule update --init
```

## Before you open a pull request

```bash
npm run typecheck && npm test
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
