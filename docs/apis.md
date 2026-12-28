# APIs with md2api

md2api turns an OpenAPI or Swagger file into docs: a page for each endpoint, code in nine languages, a way to try it, and what changed in every commit.

[Open md2api](https://api.md2magic.cybertechmind.com/) or [see an example](https://api.md2magic.cybertechmind.com/?example)

## Open your file

Paste the address of the file, or of its public repository, on the start page. You can also open a file from your computer. It is read in your browser and sent nowhere.

It reads Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON, in one file or in many.

A link that always shows the newest version, for your README:

```markdown
[API docs](https://api.md2magic.cybertechmind.com/?repo=you/project&file=openapi.yaml)
```

By its address, md2api only opens files of public repositories. A file of a private one opens in Md2Magic.

## In Md2Magic

An OpenAPI or Swagger file is in the list of your repository. Md2Magic finds it by its content, so it can have any name. The page shows its endpoints. Choose one, or press **Try it, and changes**, to open everything: each endpoint, code, a way to try it, and what changed in every commit.

This also works for private repositories. Md2Magic reads the file with your login, and md2api only gets its text. It also gets the YAML and JSON files that the API is split into.

A code block marked `openapi` or `swagger` shows an API beside your text, diagrams and slides:

````md
## Orders

```openapi
openapi: 3.1.0
info: { title: Orders, version: "1" }
paths:
  /orders:
    get:
      summary: List your orders
      responses:
        "200": { description: A page of orders }
```
````

Very large files are only found when they have `openapi` or `swagger` in their name. In VS Code, a block is shown as text for now.

## Try it

A request goes from your browser straight to your API. Your key stays in the tab, and only goes to the server you typed it for. The answer is compared with the file, so you see when the two don't fit.

## See what can break

Each commit is a version. **Changes** shows first what can break an app that uses the API, such as a field that is gone or one that is needed now.

## See only what is new

Switch on **Only new and changed**, and choose since which version. You see what to update in your app, what it can use now, and what is gone.

**Copy the plan for AI** gives the same as a task for your assistant. It can also get the plan itself, through MCP or UTCP: ask it *What is new in the API? Update our code, and tell me what we could use.* [How to connect it](ai-tools.md)

## Show the calls in order

An OpenAPI file lists the calls, but not in which order to make them. [From code](https://md2magic.cybertechmind.com/view?from=code) in Md2Magic draws the main flows of the same file as a sequence diagram. [How it finds them](diagrams.md)

A mock server, a check for pull requests, and an MCP server for your AI are in the [documentation of md2api](https://api.md2magic.cybertechmind.com/docs).
