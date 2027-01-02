---
app: md2video
version: 1
title: Prevent ../ Path Traversal Bugs
format: tall
theme: light
accent: "#52c01b"
transition: zoom
voice: bf_emma
music: none
---

# Prevent ../ Path Traversal Bugs

@use title

Resolve paths and verify they stay inside your base dir

@say Guard file download and upload handlers against ../ sequences escaping intended storage folders.

## Why it matters

@use cards

- :layers: Normalize first: Handles URL-encoded dots cleanly
- :gauge: Trailing sep: Stops /uploads matching /uploads-secret
- :clock: Best fix: Store files under server-generated UUIDs

@say Normalize first, Handles URL-encoded dots cleanly
@say Trailing sep, Stops /uploads matching /uploads-secret
@say Best fix, Store files under server-generated UUIDs

## Quick snippet

@use code

```ts
const target = path.resolve(BASE_DIR, userFile);
if (!target.startsWith(BASE_DIR + path.sep)) {
  throw new Error("Invalid path");
}
```

@say Guard file download and upload handlers against ../ sequences escaping intended storage folders.

## The takeaway

@use words

Resolve paths and verify they stay inside your base dir

@say Keep prevent ../ path traversal bugs simple, repeatable, and verified in CI.
