---
app: md2image
version: 1
title: Four Promise Combinators Side by Side
sizes: github, blog
theme: light
accent: "#a97314"
background: paper
font: clean
---

# Four Promise Combinators Side by **Side**

@use title
@label JavaScript

Pick all, allSettled, race, or any without guessing

## Key takeaways

@use cards
@background plain

- :circle-check: Timeout trick: race() fetch against delayed reject
- :layers: Resilient batch: allSettled() keeps partial successes
- :gauge: Mirror fallback: any() picks fastest healthy server

## Quick reference

@use code

```text
all:        all ok, else first error
allSettled: waits all, never rejects
race:       first settled (ok or error)
any:        first fulfilled ok
```

## Action checklist

@use checklist
@background plain

- [x] Timeout trick checked
- [ ] Resilient batch checked
- [ ] Mirror fallback checked

## Save this **JavaScript** note

@use title
@background field

Pick all, allSettled, race, or any without guessing

@button Bookmark for later

```caption
Compare fulfillment and rejection behavior across every built-in Promise combinator.

Pick all, allSettled, race, or any without guessing

#promisecombinators #race #any #allsettled
```
