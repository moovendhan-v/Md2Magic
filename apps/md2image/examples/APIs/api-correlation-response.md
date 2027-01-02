---
app: md2image
version: 1
title: Expose requestId Inside Error UIs
sizes: instagram, linkedin
theme: dark
accent: "#52e052"
background: glow
font: bold
---

# Expose requestId Inside Error **UIs**

@use title
@label APIs

Turn vague user bug reports into 10-second log lookups

## Key takeaways

@use cards
@background plain

- :check: Zero PII: Safe short random ID for screenshots
- :circle-check: End-to-end: Forward same ID to worker queues
- :layers: Instant relief: Replaces 'try again and email us'

## Quick reference

@use code

```text
UI shows: "Something went wrong (ref: req_9f2a1c)"
Support searches logs: requestId="req_9f2a1c"
```

## Action checklist

@use checklist
@background plain

- [x] Zero PII checked
- [ ] End-to-end checked
- [ ] Instant relief checked

## Save this **APIs** note

@use title
@background field

Turn vague user bug reports into 10-second log lookups

@button Bookmark for later

```caption
Echo X-Request-Id in responses and display a compact copyable reference code on error screens.

Turn vague user bug reports into 10-second log lookups

#requestidux #errorreference #api
```
