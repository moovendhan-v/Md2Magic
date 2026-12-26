# VS Code

The extensions work with the Markdown files in your project. You need no account.

## Open a file with Md2Magic

Install the [Md2Magic](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2magic) extension, or run:

```bash
code --install-extension moovendhan-the-cybertechmind.md2magic
```

Then open a `.md`, `.markdown` or `.arch` file and press the **M** button at the top right, or `Ctrl+K Shift+M` (`Cmd+K Shift+M` on a Mac). You can also right-click a file and choose **Open with Md2Magic**.

You see the same page as on the website: topics on the left, and the text, the diagrams and the slides on the right.

- **Edit as Text** puts the Markdown beside the page. The page follows while you type.
- **Edit as Document, Slides or Diagram** opens the file in that extension. **Edit** on a diagram opens that diagram.
- **Take a tour** reads the file aloud, and plays its diagrams and slides. A [voice saved with the file](shared-voice.md) begins at once, after a `git fetch`.
- **Versions** lists the commits of the file from your local Git, and what you have not committed yet.
- **Open on the web** opens the file on the website, where you can share it. It is there when the repository is on GitHub, and shows what you have pushed.

To always open Markdown this way, right-click a file, choose **Open With…**, then **Configure default editor**, and pick Md2Magic.

Diagrams, slides and voices are made by md2arch and md2slides in frames from their websites, so these need the internet. Your text is handed to the frames inside VS Code, and is not uploaded.

## The three extensions

They are installed together with Md2Magic. You can turn off any of them.

| Extension | What it does |
| --- | --- |
| [md2docs](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md-to-docs) | Shows the document in pages, and exports Word, PDF and HTML |
| [md2slides](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2slides) | Shows the slides beside the text, edits on the slide, and presents |
| [md2arch](https://marketplace.visualstudio.com/items?itemName=moovendhan-the-cybertechmind.md2arch) | Draws the diagrams beside the text, with steps and live traffic |

- **Documents:** open a `.md` file, then **Md2Docs: Open Preview**. Right-click a folder to export its files as one document.
- **Slides:** press `Ctrl+K Shift+S`, or `Cmd+K Shift+S` on a Mac. Type `/` for blocks.
- **Diagrams:** press **Open diagram** above a `md2arch` block. The built-in Markdown preview shows the diagrams too. **md2arch: Add AI Instructions to This Repository** tells coding agents how to write them.
