# Security and your data

## Your GitHub access

- You sign in at GitHub. Your password is never seen here.
- The GitHub token stays on the server, encrypted. The browser only gets a cookie that scripts cannot read (`HttpOnly`).
- Signing out in one app signs you out of all of them, ends the session, and revokes the token on GitHub.

This is how it works on `md2magic.cybertechmind.com` and the apps below it. An app that is opened at an address of its own, such as `md2slides.cybertechmind.com`, has a login of its own. It keeps the token in an encrypted `HttpOnly` cookie.

## Your files

- Files stay in your repositories. Md2Magic reads them when you open them, and keeps no copy.
- What you have not saved yet is kept in your browser.
- An app changes a repository only when you save, commit or open a pull request.

## Share links

A share link carries the document, the slides or the diagram inside itself, after the `#`. Browsers do not send that part to a server, so nothing is uploaded.

- Everyone who has the link can open it. Add a password if that is not enough: the content is then encrypted in your browser.
- The expiry date is checked by the page that opens the link. For something private, add a password as well.

## AI

- The text files for AI tools contain only documentation.
- MCP servers run on your computer.
- **Generate with AI** in md2slides sends your request to the AI service of the website.

## Report a problem

Please do not write about a security problem in a public issue. Each repository has a `SECURITY.md` that says how to report it.
