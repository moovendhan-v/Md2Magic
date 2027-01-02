---
app: md2image
version: 1
title: Export, Unset, and Scope Shell Env Vars
sizes: instagram, linkedin
theme: light
accent: "#47a914"
background: paper
font: clean
---

# Export, Unset, and Scope Shell Env **Vars**

@use title
@label Linux

Pass one-off secrets without polluting your whole terminal session

## Key takeaways

@use cards
@background plain

- :circle-check: History note: Prefix space avoids saving sensitive cmds
- :layers: Read-only env: Print single var with printenv KEY
- :gauge: Clean startup: Never leave stale prod AWS_PROFILE exported

## Quick reference

@use terminal

```console
$ LOG_LEVEL=debug node server.js  # scoped to 1 command
$ unset TEMP_TOKEN                # clean up exported var
```

## Action checklist

@use checklist
@background plain

- [x] History note checked
- [ ] Read-only env checked
- [ ] Clean startup checked

## Save this **Linux** note

@use title
@background field

Pass one-off secrets without polluting your whole terminal session

@button Bookmark for later

```caption
Prefix a single command with KEY=val instead of exporting sensitive tokens globally.

Pass one-off secrets without polluting your whole terminal session

#linuxenvvars #export #unset
```
