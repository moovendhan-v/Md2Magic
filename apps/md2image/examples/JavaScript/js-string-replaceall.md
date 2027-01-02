---
app: md2image
version: 1
title: Replace Every Match Cleanly with replaceAll
sizes: carousel
theme: light
accent: "#3824b7"
background: grid
font: clean
---

# Replace Every Match Cleanly with **replaceAll**

@use title
@label JavaScript

Stop .replace('a', 'b') replacing only the first match

## Key takeaways

@use cards
@background plain

- :activity: Clear intent: Self-documenting literal replacement
- :check: No regex escape: Dots and ? behave as plain characters
- :circle-check: Note $: Escape $$ if replacement text contains $

## Quick reference

@use code

```diff
-const slug = title.replace(" ", "-"); // first only!
+const slug = title.replaceAll(" ", "-");
```

## Action checklist

@use checklist
@background plain

- [x] Clear intent checked
- [ ] No regex escape checked
- [ ] Note $ checked

## Save this **JavaScript** note

@use title
@background field

Stop .replace('a', 'b') replacing only the first match

@button Bookmark for later

```caption
Use replaceAll for literal strings instead of constructing global regexes.

Stop .replace('a', 'b') replacing only the first match

#replaceall #javascriptstring
```
