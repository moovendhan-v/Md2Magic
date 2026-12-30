# The release mirror

Obsidian installs the plugin from the releases of [md2magic-obsidian](https://github.com/moovendhan-v/md2magic-obsidian), so that repository stays, and is never archived. The plugin is made here, in `apps/obsidian`.

[release.yml](.github/workflows/release.yml) belongs into that repository. It is kept here only to be reviewed with the plugin, and doesn't run here. Every day it builds the plugin from the public Md2Magic. If it is a different one, it is tried in the real Obsidian and released there with the next version. No token goes from one repository to the other.

**The version** is counted in the mirror: `manifest.json` and `versions.json` there are the ones Obsidian reads. The version in `apps/obsidian/manifest.json` is not used.

## Change the mirror over

After the merge of the monorepo:

1. In md2magic-obsidian, add `release.yml`, and remove `ci.yml`, `update.yml`, `products`, `.gitmodules`, `src`, `scripts`, `test`, `package.json`, `package-lock.json`, `tsconfig.json`, `eslint.config.mjs` and `styles.css`. `README.md`, `LICENSE`, `manifest.json`, `versions.json` and `.github/media` stay.
2. Run **Release** by hand with *rehearse* on.
3. Run it again with *rehearse* off, or wait for the next night.

**Back:** revert that one commit. The releases that are out stay installable all the time.
