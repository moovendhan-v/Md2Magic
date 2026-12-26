# VS Code

The extensions work with the Markdown files in your project. You need no account.

| Extension | What it does |
| --- | --- |
| [md2docs](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md-to-docs) | Shows the document in pages, and exports Word, PDF and HTML |
| [md2slides](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2slides) | Shows the slides beside the text, edits on the slide, and presents |
| md2arch | Draws the diagrams beside the text, with steps and live traffic |

md2arch is not in the Marketplace yet. Until then you can build it:

```bash
git clone https://github.com/moovendhan-v/md2arcch && cd md2arcch && npm install && npm run vscode:package
```

Then choose **Extensions: Install from VSIX…** in VS Code, and pick the file that was made in `vscode-extension`.

## Use them

- **Documents:** open a `.md` file, then **Md2Docs: Open Preview**. Right-click a folder to export its files as one document.
- **Slides:** press `Ctrl+K Shift+S`, or `Cmd+K Shift+S` on a Mac. Type `/` for blocks.
- **Diagrams:** press **Open diagram** above a `md2arch` block. The built-in Markdown preview shows the diagrams too. **md2arch: Add AI Instructions to This Repository** tells coding agents how to write them.
