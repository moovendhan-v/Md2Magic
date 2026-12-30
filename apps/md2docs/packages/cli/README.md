# md2magic-docs

Turns a Markdown file into a styled Word document. It runs on your computer: your text is sent nowhere.

```bash
npx -y @cybertechmind/md2magic-docs report.md -o report.docx
```

| Option | Does |
| --- | --- |
| `-o`, `--output` | The Word file to write |
| `-t`, `--template` | A built-in template, such as `modern` |
| `--hr-page-break` | Starts a new page at every `---` |

`-t` wins over `template:` in the file, which wins over a `md2docs.template.json` nearby. Architecture diagrams are drawn. Mermaid diagrams appear as code, because drawing them needs a browser.

To write and design documents, and for PDF, open [md2docs](https://md2docs.cybertechmind.com). MIT licence.
