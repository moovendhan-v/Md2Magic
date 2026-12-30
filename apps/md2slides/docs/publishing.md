# Publishing

The website is deployed by Cloudflare from each push to `main`. The npm packages `@cybertechmind/md2magic-slides` and `@cybertechmind/md2slides-react` and the VS Code extension are published by this repository's shared workflows: raise `version` in their `package.json` and merge. See [Publishing](../../../.github/PUBLISHING.md).

Tests run first, including the [screen tests](screen-tests.md); if they fail, nothing is published. (Cloudflare deploys the website from the push by itself. To hold that back too, see "Protect the website" there.)

Before md2slides moved into this repository, a changed package got its next version by itself. Now a version is always raised by hand, in a pull request. For the extension, also add an entry to `vscode-extension/CHANGELOG.md`.

## Claude plugin

`plugins/md2slides` is published by being on `main`: Claude Code installs it from this repository. Users get a change only when `version` in `plugins/md2slides/.claude-plugin/plugin.json` goes up, so raise it with every change.

The plugin runs a fixed version of `@cybertechmind/md2magic-slides` (`plugins/md2slides/.mcp.json`), as Anthropic's directory requires. After a new version of that package is on npm, set it there and raise the plugin's `version`.

Check it, and try it without installing:

```bash
claude plugin validate --profile directory --strict plugins/md2slides
claude --plugin-dir plugins/md2slides
```

**Anthropic's directory** (so people can find it inside Claude), once: [claude.ai/directory/manage](https://claude.ai/directory/manage) → Submit new → Plugin bundle.

- Needs a paid Claude plan, and GitHub connected on claude.ai
- Repository: `moovendhan-v/Md2Magic`. If it was submitted with `moovendhan-v/md2slides` before, leave it: that address goes on working
- Plugin path: `apps/md2slides/plugins/md2slides`
- Branch: `main`

The form asks about data. The plugin's README says what it runs, sends and stores. A person at Anthropic looks at plugins that start an npm package, so allow time for that.
