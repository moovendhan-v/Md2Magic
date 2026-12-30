# md2api for VS Code

Opens an OpenAPI or Swagger file as API docs, beside the text you write.

![The page of one endpoint, with its fields, code and an example answer](https://raw.githubusercontent.com/moovendhan-v/Md2Magic/main/apps/md2api/.github/media/vscode.png)

Open the file and press the **{ }** button at the top right, or `Ctrl+K Shift+A` (`Cmd+K Shift+A` on a Mac). **md2api: Find the APIs in This Folder** looks for the file for you.

- **Write beside it.** The page follows while you type. A mistake is shown with its line, and a click takes you there.
- **Try it, without CORS.** VS Code sends the request, so any API answers, also one on your computer. Your keys are only kept until you close the page.
- **See what changed.** Every commit is a version, and so is what you have not committed yet. Changes that can break programs come first.
- **Only what is new.** One switch shows the endpoints to update and to add, as a plan you can paste to your AI.
- **Ask it with AI.** **md2api: Let Your AI Assistant Ask the API** connects Copilot, Claude Code or Cursor through MCP.

It reads Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML, JSON or an `openapi` block in Markdown, in one file or in many.

Your file is read on your computer and is not sent anywhere. Only **Send** in Try it sends something, to the server you chose. To share the docs with a link, use [md2api.cybertechmind.com](https://md2api.cybertechmind.com).
