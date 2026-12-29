# md2api

Your OpenAPI or Swagger file as docs, a mock server, a check for breaking changes, and an MCP server for your AI. It runs on your computer and sends nothing to anybody.

```bash
npx @cybertechmind/md2magic-api check                  # Is the file right, and what is not explained?
npx @cybertechmind/md2magic-api changes main --fail    # What changed since main? Fails when it can break programs
npx @cybertechmind/md2magic-api mock --port 4010       # A server that answers from the examples
npx @cybertechmind/md2magic-api show "POST /parcels"   # One endpoint as Markdown
npx @cybertechmind/md2magic-api code "POST /parcels" --in python
npx @cybertechmind/md2magic-api plan                   # What to update and to add in an app that uses it
npx @cybertechmind/md2magic-api utcp init              # The tools for UTCP
claude mcp add md2api -- npx -y @cybertechmind/md2magic-api mcp
```

It reads Swagger 2.0 and OpenAPI 3.0, 3.1 and 3.2, in YAML or JSON, in one file or in many. Without a file, it takes the only one of the repository.

Read the same file as pages at [md2api.cybertechmind.com](https://md2api.cybertechmind.com). All of it is explained in [the documentation](https://md2api.cybertechmind.com/docs).

MIT
