# The Md2Magic canvas

The dashboard lists the Markdown files of a repository. Open one, and you see the whole file on one page: text, diagrams and slides together.

## Find something

The list beside the page shows every topic, and whether it holds text, diagrams or slides. The search looks through titles and through everything that is written, also inside diagrams and slides.

## Read it in another language

If a file has [translations](file-format.md), a button shows the language you read. Choose another, and you stay at the same topic. The address keeps the language as `&lang=de`, so you can send it to someone. If your browser is set to one of the languages, the page offers it, but never changes by itself. The buttons of Md2Magic stay in English.

## Edit it

- **Edit as** Document, Slides or Diagram opens the file in that app.
- **Edit** on a diagram or on slides opens just that part.

Apps save by committing to your repository, or by opening a pull request.

## Versions

Every commit of the file is a version. Open an older one, or see what a commit changed, topic by topic, before and after. Nothing extra is stored: this is your Git history.

## Share it

Press **Share** to make a link for people without an account. They can read the file, take the tour, and present its diagrams and slides. They can't change anything, and see nothing else of your repository.

1. Choose who can open it: people with a password, or everyone with the link. A password is suggested, and you can type your own.
2. Choose when the link ends, if you want that.
3. Press **Create link**, then **Copy both**. The password is not shown again later, but you can set a new one.

The link shows the file as it was when you shared it. Press **Update** in the same place to share the newest text; the link and the password stay the same. **Stop sharing** ends the link at once. How the copy is kept is described in [Security and your data](security.md).

## Examples inside a file

A code block marked `md` that contains a diagram or slides gets the buttons **Code** and **Preview**. The pages of this documentation use the same.

## Links that open a file

| Address | Opens |
| --- | --- |
| `https://md2magic.cybertechmind.com/file?repo=OWNER/NAME&file=PATH` | The canvas |
| `https://docs.md2magic.cybertechmind.com/app?repo=OWNER/NAME&file=PATH` | The document |
| `https://slides.md2magic.cybertechmind.com/app?repo=OWNER/NAME&file=PATH` | The slides |
| `https://arch.md2magic.cybertechmind.com/?repo=OWNER/NAME&file=PATH` | The diagrams |

- `&version=` and a full commit id opens that version on the canvas.
- Leave out `file` in the last three to start something new in that repository.

Whoever opens such a link signs in with GitHub, and needs access to the repository. To show something to people without an account, use **Share**.
