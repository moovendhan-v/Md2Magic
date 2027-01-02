---
app: md2image
version: 1
title: Use Clear Unix Exit Codes in Node CLIs
sizes: github, blog
theme: dark
accent: "#45ed9c"
background: glow
font: bold
---

# Use Clear Unix Exit Codes in Node **CLIs**

@use title
@label Node

Signal success, bad usage, and failures cleanly to CI

## Key takeaways

@use cards
@background plain

- :check: Skip abrupt exit: Prefer process.exitCode = 1 over exit()
- :circle-check: Let stdout flush: Abrupt exit truncates piped JSON
- :layers: CI relies: Workflows branch strictly on exit code

## Quick reference

@use code

```text
0 -> success
1 -> general error / failed check
2 -> invalid CLI flags or usage
```

## Action checklist

@use checklist
@background plain

- [x] Skip abrupt exit checked
- [ ] Let stdout flush checked
- [ ] CI relies checked

## Save this **Node** note

@use title
@background field

Signal success, bad usage, and failures cleanly to CI

@button Bookmark for later

```caption
Return 0 on success, 1 on runtime error, and 2 on invalid CLI arguments.

Signal success, bad usage, and failures cleanly to CI

#nodeexitcode #cliconventions
```
