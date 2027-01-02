---
app: md2image
version: 1
title: Stream Large Text Files Line by Line
sizes: carousel, slide
theme: light
accent: "#8a18a5"
background: paper
font: clean
---

# Stream Large Text Files Line by **Line**

@use title
@label Node

Parse gigabyte CSV or NDJSON logs with readline

## Copy-paste pattern

@use code
@background plain

```js
const rl = readline.createInterface({ input: fs.createReadStream(file) });
for await (const line of rl) handle(line);
```

## Three things to remember

@use cards

- :circle-check: Tiny RAM: Processes millions of lines steadily
- :layers: Skip blanks: Ignore empty trailing newlines safely
- :gauge: Fast CLI: Great for log filtering and ETL scripts

## Before you ship

@use checklist
@background plain

- [x] Tiny RAM checked
- [ ] Skip blanks checked
- [ ] Fast CLI checked

## Save this **Node** note

@use title
@background field

Parse gigabyte CSV or NDJSON logs with readline

@button Bookmark for later

```caption
Combine fs.createReadStream with readline so Node never loads an entire file into RAM.

Parse gigabyte CSV or NDJSON logs with readline

#nodereadline #streamlines #ndjson
```
