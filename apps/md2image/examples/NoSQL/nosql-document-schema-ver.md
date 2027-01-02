---
app: md2image
version: 1
title: Version NoSQL Documents with schemaVersion
sizes: linkedin, carousel
theme: light
accent: "#66c615"
background: grid
font: narrow
---

# Version NoSQL Documents with **schemaVersion**

@use title
@label NoSQL

Migrate evolving JSON shapes lazily on read without downtime

## Copy-paste pattern

@use code
@background plain

```json
{ "_id": "u_42", "schemaVersion": 2, "displayName": "Ada" }
```

## Three things to remember

@use cards

- :activity: Zero outage: App understands v1 and v2 simultaneously
- :check: Lazy upgrade: Rewrite doc to v2 on next update
- :circle-check: Easy audit: Query count where schemaVersion < 2

## Before you ship

@use checklist
@background plain

- [x] Zero outage checked
- [ ] Lazy upgrade checked
- [ ] Easy audit checked

## Save this **NoSQL** note

@use title
@background field

Migrate evolving JSON shapes lazily on read without downtime

@button Bookmark for later

```caption
Add a numeric schemaVersion field so background jobs or read mappers upgrade old docs cleanly.

Migrate evolving JSON shapes lazily on read without downtime

#nosqlschemaversion #lazymigration
```
