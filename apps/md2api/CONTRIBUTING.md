# Contributing to md2api

Thanks for helping. Problems and ideas go into [issues](https://github.com/moovendhan-v/Md2Magic/issues).

## Set it up

Needs Node.js 22.19 or later. In the top folder of Md2Magic:

```bash
npm run rush -- install --to md2api && npm run rush -- build --to-except md2api
```

The other commands run in `apps/md2api`:

```bash
npm run dev
```

## Before you open a pull request

```bash
npm test && npm run build
```

- Everything that reads or explains an API is in `src/lib`. The website and the command use the same code, so try both.
- The API in `examples` is invented. Please keep it so.

## Pull requests

- One change in each pull request. Say what was wrong or missing, and how you tried your change.
- Add a picture for anything that can be seen, in light and dark.
- For something large, open an issue first, so that no work is lost.
- Leave out secrets, private data, and files you may not share.

Your contribution is published under the [MIT licence](LICENSE), like the rest.
