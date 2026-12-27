# One voice for everyone

A natural voice is made in the browser. Without more, everyone who opens a file downloads the voice and makes the same sound again. Save the voice with the file, and it is made once: everyone after that presses **Take a tour** and it begins at once, without the download.

There is no server that you have to pay for. The voice is kept in your repository, beside the file.

## Save it by hand

1. Open the file in Md2Magic and press **Take a tour**.
2. When all of it is ready, press **Save the voice** in the bar below.
3. Choose where to save it, and press **Upload to GitHub**. Nothing is uploaded before that.

| Where | What it does |
| --- | --- |
| The main branch, beside the file | Adds one commit with `shop.md.voice` next to `shop.md`. Each update stays in the history of the repository, about 0.3 MB for a minute of speech. If your main branch is deployed by itself, it may start a deployment. |
| `md2magic-voice`, a branch of its own | Your main branch and its history stay as they are. This is the only way when the main branch takes pull requests only. |

You need to be allowed to push to the repository.

## When the text changes

Start the tour after you have changed the file, and Md2Magic asks whether to update the voice. It says how many sentences are new. Only those are made again, and then the saved voice is replaced. With **Not now**, you still hear the new text, and nothing is uploaded.

## Let GitHub do it

A GitHub Action can make the voice each time you push. Put this file in your repository as `.github/workflows/voice.yml`, and change `docs/**/*.md` in both places to the files that you want read aloud:

```yaml
name: Voice
on:
  push:
    branches: [main]
    paths: ["docs/**/*.md"]
  workflow_dispatch:
concurrency: md2magic-voice

jobs:
  make:
    runs-on: ubuntu-latest
    timeout-minutes: 120
    permissions:
      contents: read
    outputs:
      changed: ${{ steps.voice.outputs.changed }}
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - id: voice
        env:
          FILES: |
            docs/**/*.md
          VOICE: af_heart
        run: |
          mkdir "$RUNNER_TEMP/tool" && cd "$RUNNER_TEMP/tool"
          curl -fsSLO https://md2magic.cybertechmind.com/voice.mjs
          npm install --silent --ignore-scripts playwright-core@1.66.1
          cd "$GITHUB_WORKSPACE"
          mkdir "$RUNNER_TEMP/voices"
          node "$RUNNER_TEMP/tool/voice.mjs" "$RUNNER_TEMP/voices"
          tar -cf "$RUNNER_TEMP/voices.tar" -C "$RUNNER_TEMP/voices" .
      - if: steps.voice.outputs.changed == 'true'
        uses: actions/upload-artifact@v4
        with:
          name: voices
          path: ${{ runner.temp }}/voices.tar
          retention-days: 1

  save:
    needs: make
    if: needs.make.outputs.changed == 'true'
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/download-artifact@v4
        with:
          name: voices
      - env:
          TOKEN: ${{ github.token }}
        run: |
          mkdir voices && tar -xf voices.tar -C voices && cd voices
          git init -q -b md2magic-voice
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git add -A
          git commit -q --allow-empty -m "Voices of the Markdown files, made by Md2Magic [skip ci]"
          git push -q --force "https://x-access-token:$TOKEN@github.com/$GITHUB_REPOSITORY.git" md2magic-voice
```

To make the voices of the files you have already, open **Actions** on GitHub, choose **Voice**, and press **Run workflow**.

- Files that have not changed are skipped, and in a changed file only the new sentences are made.
- A sentence takes a few seconds, so a long file takes some minutes. Public repositories can use GitHub's standard computers for free. Private ones have free minutes each month.
- `VOICE` is one of `af_heart` (Heart), `am_michael` (Michael), `bf_emma` (Emma), `bm_george` (George), or the quick `eleanor`, `otis`, `edith` and `frank`.

## Where it is kept

The voice of `docs/shop.md` is `docs/shop.md.voice`, beside the file or on the branch `md2magic-voice`. The Action always uses the branch, so that it does not add a commit to your main branch each time. If there are two, the one that was made for the present text is used.

- A second of speech takes about 5 kB.
- The branch `md2magic-voice` always has one commit, so old voices do not pile up. Do not merge it: GitHub may offer that after a push, and you can ignore it.
- To remove a voice, delete its `.voice` file. To remove all on the branch, delete the branch.
- Some hosts build every branch. If yours does, leave `md2magic-voice` out in its settings.

## What people hear

- Who has never chosen a voice hears the saved one. Who chose another one hears that, made in their browser as before.
- The saved voice reads the summary. With **Everything**, the sentences that are missing are made in the browser.
- A file without a saved voice works as always.
- A [link that you share](security.md) takes the voice along. If you save the voice later, press **Update** in **Share**.
- In VS Code, the voice comes with `git fetch`.
- Saved voices are only for English for now. A translation is read by a voice of the reader's device, and the Action leaves out files whose `language` is another one.
