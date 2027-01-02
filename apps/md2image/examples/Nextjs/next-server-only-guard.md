---
app: md2image
version: 1
title: Block Secret Modules from Client Bundles
sizes: linkedin, carousel
theme: dark
accent: "#482acb"
background: dots
font: bold
---

# Block Secret Modules from Client **Bundles**

@use title
@label Nextjs

Drop import 'server-only' at line 1 of DB and auth helpers

## Copy-paste pattern

@use code
@background plain

```ts
import "server-only";
export const db = createDb(process.env.DATABASE_URL!);
```

## Three things to remember

@use cards

- :file-text: Zero leaks: Build fails before secret code hits browser
- :activity: One line: Tiny safeguard with massive upside
- :check: Pair client: Use 'client-only' for browser-only utils

## Before you ship

@use checklist
@background plain

- [x] Zero leaks checked
- [ ] One line checked
- [ ] Pair client checked

## Save this **Nextjs** note

@use title
@background field

Drop import 'server-only' at line 1 of DB and auth helpers

@button Bookmark for later

```caption
Turn accidental client imports of server secrets into immediate build-time errors.

Drop import 'server-only' at line 1 of DB and auth helpers

#serveronly #nextjssecurity
```
