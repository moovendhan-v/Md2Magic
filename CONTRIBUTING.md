# Contributing to md2db

Thanks for helping. Problems and ideas go into [issues](https://github.com/moovendhan-v/md2db/issues).

## Set it up

Needs Node.js 22 or later.

```bash
npm ci
```

```bash
npm run dev
```

## Before you open a pull request

```bash
npm test && npm run build
```

- Everything that reads or explains a database is in `src/lib`. The website and the command use the same code, so try both.
- The tests of the command need PostgreSQL and MariaDB for a part of it. Without them that part is left out here, and runs on the pull request.

## Pull requests

- One change in each pull request. Say what was wrong or missing, and how you tried your change.
- Add a picture for anything that can be seen, in light and dark.
- For something large, open an issue first, so that no work is lost.
- Leave out secrets, private data, and files you may not share.

Your contribution is published under the [MIT licence](LICENSE), like the rest.
