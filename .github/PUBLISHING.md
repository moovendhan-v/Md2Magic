# Publishing to npm

No password or token is stored anywhere. npm trusts one workflow file in one repository, and GitHub proves that it is that one ([trusted publishing](https://docs.npmjs.com/trusted-publishers)).

**A new version:** raise `version` in the `package.json` of the package and merge to `main`. The workflow builds, tests and publishes it, and adds a tag and a GitHub release.

## Add a package

1. Add `.github/workflows/publish-npm.yml` to its repository, with your folder and commands:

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

   `repository.url` in its `package.json` has to be this repository. Each command under `bin` has to answer `--version`.

2. Once, on your own computer: publish it for the first time, and tell npm to trust the workflow. npm asks for your second factor.

   ```bash
   npx npm@11 publish ./packages/NAME --access public
   npx npm@11 trust github NAME --repo OWNER/REPOSITORY --file publish-npm.yml --allow-publish
   ```

Whoever can push to `main` of Md2Magic can change this workflow for all packages that use it.
