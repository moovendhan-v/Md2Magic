# Publishing

No password or token is stored anywhere. npm and the VS Code Marketplace trust one workflow file each in this repository, and GitHub proves that it is that one ([trusted publishing](https://docs.npmjs.com/trusted-publishers)).

**A new version:** raise `version` in the `package.json` of the package or extension and merge to `main`. The workflow builds, tests and publishes it, and adds a tag such as `md2db-v0.2.0` and a GitHub release. A version that is out already is left alone, so merging anything else publishes nothing.

| Workflow | Publishes | Tags |
| --- | --- | --- |
| [publish-npm.yml](workflows/publish-npm.yml) | 9 npm packages | `md2magic-v…`, `md2docs-v…`, `md2db-v…`, `md2api-v…`, `md2video-v…`, `md2image-v…`, `md2arch-v…`, `md2slides-v…`, `md2slides-react-v…` |
| [publish-vscode.yml](workflows/publish-vscode.yml) | 6 VS Code extensions, the Md2Magic pack last | `md2docs-vscode-v…`, `md2slides-vscode-v…`, and so on |

What is published, and from which folder, is in [releases.mjs](../common/scripts/releases.mjs). To see what would be published now:

```bash
node common/scripts/releases.mjs npm
```

```bash
node common/scripts/releases.mjs vscode
```

## What npm and the Marketplace have to trust

On npmjs.com, for each package: *Settings → Trusted Publisher → GitHub Actions*, with the user `moovendhan-v`, the repository `Md2Magic` and the workflow `publish-npm.yml`. The environment stays empty. The same from a terminal, where npm asks for your second factor:

```bash
npx npm@11 trust github @cybertechmind/NAME --repo moovendhan-v/Md2Magic --file publish-npm.yml --allow-publish
```

At [marketplace.visualstudio.com/manage](https://marketplace.visualstudio.com/manage), for the publisher: *Trusted Publishing → Create*, with the owner `moovendhan-v`, the repository `Md2Magic` and the workflow `publish-vscode.yml`. The environment stays empty.

## Add a package

1. Put its folder into `common/scripts/releases.mjs`. In its `package.json`, `repository.url` is this repository and `repository.directory` its folder. Each command under `bin` has to answer `--version`.
2. Publish it once from your own computer, and then let npm trust the workflow as above:

   ```bash
   npx npm@11 publish ./FOLDER --access public
   ```

   Or publish an almost empty `package.json` with the name and version 0.0.1, and let the workflow publish the real one. npm may hold a first version as `0.0.0-stage`, until you approve it under *Staged Packages* on npmjs.com.

## Our other repositories

[npm-package.yml](workflows/npm-package.yml) publishes a package of another repository that uses npm and has a `package-lock.json`. Such a repository calls it from its own `.github/workflows/publish-npm.yml`:

```yaml
name: Publish to npm
on:
  push:
    branches: [main]
    paths: [packages/NAME/package.json]
  workflow_dispatch:
permissions:
  contents: read
concurrency:
  group: publish-npm
jobs:
  npm:
    uses: moovendhan-v/Md2Magic/.github/workflows/npm-package.yml@main
    permissions:
      contents: write
      id-token: write
    with:
      folder: packages/NAME
      check: npm test
```

Whoever can push to `main` of Md2Magic can change these workflows.
