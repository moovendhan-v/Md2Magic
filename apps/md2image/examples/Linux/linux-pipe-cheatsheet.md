---
app: md2image
version: 1
title: Six Power Pipes Every Terminal User Uses
sizes: linkedin, carousel
theme: light
accent: "#22aeb9"
background: grid
font: narrow
---

# Six Power Pipes Every Terminal User **Uses**

@use title
@label Linux

Combine grep, awk, sort, uniq, head, and wc cleanly

## Copy-paste pattern

@use terminal
@background plain

```console
$ cat access.log | grep " 500 " | awk '{print $7}' | sort | uniq -c | sort -nr | head
```

## Three things to remember

@use cards

- :activity: Composable: Small single-purpose tools chain endlessly
- :check: Fast: Streams gigabytes cleanly without big RAM
- :circle-check: Quick stats: Add wc -l to count total matching lines

## Before you ship

@use checklist
@background plain

- [x] Composable checked
- [ ] Fast checked
- [ ] Quick stats checked

## Save this **Linux** note

@use title
@background field

Combine grep, awk, sort, uniq, head, and wc cleanly

@button Bookmark for later

```caption
Slice logs, count errors, and summarize CSVs straight from the shell in seconds.

Combine grep, awk, sort, uniq, head, and wc cleanly

#linuxpipes #grepawksortuniq
```
