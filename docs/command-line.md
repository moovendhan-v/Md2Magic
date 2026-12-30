# Command line, CI and React

## Markdown to Word in a terminal

```bash
npx -y github:moovendhan-v/md2Docs report.md -o report.docx
```

The first run takes a little longer. Keep the `github:` part: the package called `md2docs` on npm is by somebody else, and does something different.

| Option | Does |
| --- | --- |
| `-o`, `--output` | The Word file to write |
| `-t`, `--template` | A built-in template, such as `modern` |
| `--hr-page-break` | Starts a new page at every `---` |

`-t` wins over `template:` in the file, which wins over a `md2docs.template.json` nearby. Mermaid diagrams appear as code here, because drawing them needs a browser. The GitHub Action draws them.

## Documents in GitHub Actions

This makes Word and PDF files of your documentation with every push:

```yaml
name: Documents
on: push
jobs:
  export:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: moovendhan-v/Md2Magic/apps/md2docs@main
        with:
          files: docs/**/*.md
          formats: docx,pdf
      - uses: actions/upload-artifact@v4
        with:
          name: documents
          path: md2docs-out
```

| Input | Default | |
| --- | --- | --- |
| `files` | needed | Files or patterns, one on each line |
| `formats` | `docx` | `docx`, `pdf` and `html`, separated by commas |
| `output` | `md2docs-out` | The folder to write into |
| `template` | | A built-in template, for files that name none |

## Slides in your React app

```bash
npm i @cybertechmind/md2slides-react @tanstack/react-query
```

```tsx
import { SlideStudio } from "@cybertechmind/md2slides-react";
import "@cybertechmind/md2slides-react/styles.css";

export function DeckEditor({ markdown, save }: { markdown: string; save: (md: string) => void }) {
  return (
    <div style={{ height: 720 }}>
      <SlideStudio value={markdown} onChange={save} />
    </div>
  );
}
```

`readOnly` shows the slides without editing. All properties are in the [package's readme](https://www.npmjs.com/package/@cybertechmind/md2slides-react).

## Md2Magic in your app

Show a file with its topics, diagrams, slides and tour inside another app. The text goes from your page to the frame, and to no server.

```html
<iframe id="page" src="https://md2magic.cybertechmind.com/view" allow="autoplay; fullscreen; clipboard-write" title="Page"></iframe>
<script>
  const frame = document.getElementById("page");
  const origin = "https://md2magic.cybertechmind.com";
  const show = (text) => frame.contentWindow.postMessage({ type: "md2magic:file", text, name: "Shop", dark: true }, origin);
  addEventListener("message", (e) => {
    if (e.source === frame.contentWindow && e.data.type === "md2magic:ready") show("# Shop");
  });
</script>
```

Call `show` again whenever the text changes. `app` can be `docs`, `slides` or `arch`; without it, the text says itself what it is. If your website has a Content Security Policy, allow the address in `frame-src`.

### Live cards

A page can name things that only your app knows, such as tasks. Hand them over as `cards`, and call `show` again when one changes: the text stays, and only the card is new.

```js
const cards = {
  "task-7": { id: "7", label: "#7", title: "Fix the login", status: { name: "In progress", color: "#2563eb" }, note: "3 Jan" },
  "overdue": { title: "Overdue tasks", total: 12, items: [{ id: "9", label: "#9", title: "Renew the certificate" }] },
};
frame.contentWindow.postMessage({ type: "md2magic:file", text, cards }, origin);
```

- `[Task #7](#card-task-7)` on a line of its own becomes the card, and `[Overdue tasks](#card-overdue)` the list.
- `#7` in a sentence becomes a small link with the title, because a card has this `label`.
- When someone chooses one that has an `id`, your page gets `{ type: "md2magic:card", id }`.
- `done: true` strikes it through. `off: true` is for one that the reader may not see: say so in its `title`.

Only hand over what this reader may see. Without `cards`, the words of the link stay in the text.

## Check slides in CI

The checker of [AI tools](ai-tools.md) is plain HTTP. It answers with the number of slides, their titles, and problems with their line.
