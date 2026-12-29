# Security and your data

## Your GitHub access

- You sign in at GitHub. Your password is never seen here.
- The GitHub token stays on the server, encrypted. The browser only gets a cookie that scripts cannot read (`HttpOnly`).
- The name of the repository that you work in is in a second cookie, `md2magic_repo`, which all apps read. It is only a name and opens nothing. Signing out removes it.
- md2video, md2image, md2db and md2api get no login. A frame of Md2Magic shows them the files, and gives them the text of the files that they can open in the chosen repository, and the pictures that these files show. No other website can use that frame.
- These four can't save anything by themselves. The frame shows you which repository and which file it is, and only your click on **Save** there writes it. A file that is already there is only replaced after you agreed.
- Signing out in one app signs you out of all of them, ends the session, and revokes the token on GitHub.

This is how it works on `md2magic.cybertechmind.com` and the apps below it. An app that is opened at an address of its own, such as `md2slides.cybertechmind.com`, has a login of its own. It keeps the token in an encrypted `HttpOnly` cookie.

## Your files

- Files stay in your repositories. Md2Magic reads them when you open them, and keeps no copy, except of a file that you share with a link, or that an AI tool makes into a page.
- What you have not saved yet is kept in your browser.
- An app changes a repository only when you save, commit or open a pull request. **Save the voice** asks first, and says where it writes.
- The [GitHub Action for voices](shared-voice.md) makes them in a browser on GitHub's computers. The part that opens the website can only read the repository. The part that writes gets nothing but the finished sound.

## Links to a file in Md2Magic

**Share** on the page of a file makes a link for people without an account. For it, the server keeps a copy of that one file, and of its saved voice.

- The copy is encrypted. It is deleted when you stop sharing, or when the link ends.
- Of a password, only a slow hash is kept, so nobody can read it there, and you can't see it again either.
- After 10 wrong passwords from one address, that address has to wait up to 15 minutes.
- The link does not give access to your repository, to other files or to later changes. Press **Update** to share the newest text.
- Search engines are told not to list these pages.

## Files of public repositories

A [badge](github.md) opens a file of a public repository without a login. The visitor's browser gets the file, its pictures and its saved voice from GitHub itself. They do not pass through this website's server, and no copy is kept. That page can't read private repositories.

The [preview for pull requests](github.md) runs on GitHub's computers. It asks GitHub for the names of the changed files and writes one comment. It never downloads or runs what is in the pull request. The [docs check](docs-check.md) works the same way, and also reads the text of your pages there. So does the [order to read a pull request in](explain.md), which only reads the list of changes and the page about them. Nothing of it reaches this website.

## Pages made by AI tools

An AI tool can make a page without a login, and so can **Get a short link** in [View a file](https://md2magic.cybertechmind.com/view).

- The server keeps an encrypted copy for 30 days, and then deletes it. Whoever made the page also gets an address that deletes it at once.
- Everyone who has the link can read it. There is no password, so nothing private belongs there. For that, commit the file and use **Share**.
- Anyone can make such a page, so it says that an AI tool wrote it.

With the skill for Claude Code, a page is first opened on your computer. It is inside its address, after the `#`, which browsers send to no server. This is no password: whoever gets that address or the `page.html` can read it.

What you only paste into **View a file**, or what another app shows there, is not sent to a server.

## Share links of the apps

A share link of md2docs, md2slides or md2arch carries the document, the slides or the diagram inside itself, after the `#`. Browsers do not send that part to a server, so nothing is uploaded.

- Everyone who has the link can open it. Add a password if that is not enough: the content is then encrypted in your browser.
- The expiry date is checked by the page that opens the link. For something private, add a password as well.

## AI

- The text files for AI tools contain only documentation.
- The MCP servers of md2slides and md2arch run on your computer. The one of Md2Magic is on the website, and only gets the page that it is to make.
- **Generate with AI** in md2slides sends your request to the AI service of the website.

## Report a problem

Please do not write about a security problem in a public issue. Each repository has a `SECURITY.md` that says how to report it.
