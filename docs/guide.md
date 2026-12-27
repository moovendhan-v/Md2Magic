# md2api

md2api turns your OpenAPI or Swagger file into docs that people like to read: a page for each endpoint, code in nine languages, a way to try it, and what changed in every version. All of it comes from the file you already have. There is no account and no server that keeps anything.

## Start

You need one file that describes your API. Any of these works:

- **OpenAPI** 3.0, 3.1 or 3.2, or **Swagger** 2.0, in YAML or JSON
- **Markdown** with an `openapi` block in it

Most frameworks make this file for you. Look for an address such as `/openapi.json`, `/swagger.json` or `/v3/api-docs` on your server.

Then open it in one of these ways:

1. Paste its address on the [start page](/), or the address of the repository on GitHub. The repository has to be public.
2. Open a file from your computer, or drop it on the start page. It is read in your browser and sent nowhere.
3. Paste the text itself anywhere on the start page.

A file from GitHub also has its versions, because each commit is one.

## What it understands

| Part | What you see |
| --- | --- |
| Parameters in the path, the query, headers and cookies | Each with its type, limits, allowed values, default and example |
| Every way to write a list or an object into an address | `simple`, `label`, `matrix`, `form`, `spaceDelimited`, `pipeDelimited` and `deepObject`, with and without `explode` |
| `oneOf`, `anyOf` and `discriminator` | Buttons to change between the kinds |
| `allOf` | One list with all fields |
| `if`, `then`, `else` | “When kind is …” |
| Bodies | JSON, XML, forms, files, and forms with files |
| Answers that keep coming | Events (SSE) and JSON lines, with `itemSchema` |
| Logins | Keys, tokens, name and password, OAuth 2 and OpenID Connect, one or several together |
| Webhooks and callbacks | What the API sends to you |
| Groups | Tags, tags in tags, and `x-tagGroups` |
| `$ref` | In the same file, and in other files of the repository |

What has no example gets one that fits its type and its limits. If something in the file is not right, such as a `$ref` that leads nowhere, the first page says so.

## Say what it is for

A path tells where something is. It does not tell when somebody needs it. Write that into the file:

```yaml
paths:
  /parcels:
    post:
      summary: Send a parcel
      description: |
        Makes the label and tells the driver. You pay when the driver picks it up, and not before.
```

`summary` is the name in the list, so keep it short. `description` can have Markdown: tables, lists and links.

The first page lists the endpoints that nobody has explained. **Copy a task for your AI** gives you a text for the AI that works in your code. It looks for the reason in the code and its history, and is told not to make one up.

## Try it

**Try it** sends a real request from your browser straight to the API. You choose the server, or write your own address such as `http://localhost:3000`.

- **Your key** is only kept in the tab, until you close or reload it. It goes to the server you typed it for. If you choose another server, it is not sent there.
- **Cookies** of your browser are never sent.
- **The answer is compared with the file.** You see which field is missing or has the wrong type.
- **Without a server**, choose “Answer from the examples, and send nothing”.

If the browser gets no answer, the API may not allow other websites to call it. This is called CORS. Let your API answer with this header, or copy the request as cURL and run it in a terminal:

```http
Access-Control-Allow-Origin: https://md2api.cybertechmind.com
```

## Versions and what can break

Open **Changes** to see every commit that changed the file, or compare any two. What can break a program comes first:

- an endpoint, a field or a status that is gone
- a field, a header or a login that is needed now
- a type that is another one
- a value that is not allowed any more, or a limit that is narrower
- a field in the answer that can be missing or null now
- a new value or a new kind in an answer, which old programs don't know

What is only more, such as a new endpoint or a field that may be left out, is no risk.

If the file has other files, the page looks at the commits of the first one. The command below compares all of them.

To stop such a change before it is merged:

```yaml
name: API
on: pull_request
permissions:
  contents: read
jobs:
  changes:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with: { fetch-depth: 0 }
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npx -y md2api check --strict
      - run: npx -y md2api changes origin/${{ github.base_ref }} --fail
```

## A server from your examples

Build the app before the API is there:

```bash
npx md2api mock openapi.yaml
```

It answers at `http://localhost:4010` with the examples of the file. It refuses a request that does not fit, and says why. When you change the file, the next answer is already the new one.

Ask for another answer with a header:

```bash
curl -H "Prefer: code=404" http://localhost:4010/parcels/P-204117
```

`Prefer: example=name` gives an example by its name. It does not look at logins, and it keeps nothing.

## For your AI

Every page has **Copy for AI**, which copies it as Markdown. An assistant that works in your project can ask the file itself, with the MCP server that runs on your computer:

```bash
claude mcp add md2api -- npx -y md2api mcp
```

For Cursor, Claude Desktop and others:

```json
{ "mcpServers": { "md2api": { "command": "npx", "args": ["-y", "md2api", "mcp"] } } }
```

| Tool | What it answers |
| --- | --- |
| `api_overview` | What the API is for, and every endpoint |
| `endpoint` | All about one endpoint |
| `search_api` | Which endpoint, field or model is about something |
| `model` | All about one model, and who uses it |
| `request_example` | Code that calls an endpoint |
| `check_json` | Whether a JSON value fits the file |
| `api_changes` | What changed since a commit, and what it can break |
| `unexplained_endpoints` | What nobody has explained yet |

All of them only read. They never call your API.

## Commands

| Command | What it does |
| --- | --- |
| `md2api check [file] --min 80 --strict` | Fails when fewer than 80% of the endpoints are explained, or when something in the file is not right |
| `md2api changes <from> [to] --fail` | What changed between two commits. Fails when it can break programs |
| `md2api mock [file] --port 4010` | A server that answers from the examples |
| `md2api show [name]` | The whole API, an endpoint or a model as Markdown |
| `md2api code "GET /parcels" --in python` | Code that calls an endpoint |
| `md2api mcp [file]` | The MCP server |

Without a file, it takes the only OpenAPI or Swagger file of the repository.

## Links

| Address | What it opens |
| --- | --- |
| `/?repo=you/project&file=openapi.yaml` | A file on GitHub. Add `&ref=v2` for a branch or a tag |
| `/?url=https://…/openapi.json` | A file on any server that allows it |
| `…&op=POST /parcels` | One endpoint |
| `…&model=Parcel` | One model |
| `…&view=changes` | The versions |

Put one into your README:

```markdown
[API docs](https://md2api.cybertechmind.com/?repo=you/project&file=openapi.yaml)
```

## What stays where

- Your file stays in your repository or on your computer. The website has no server that could keep it.
- The browser asks GitHub for a public file, without a login.
- A draft that you write here is in the storage of your browser.
- A link to a draft has the whole file inside it, behind the `#`, which a browser does not send to a server.
- Keys and tokens are in the memory of the tab, and in no storage.
