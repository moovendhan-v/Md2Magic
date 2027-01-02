---
app: md2image
version: 1
title: The Five-Line Dockerfile Cache Rule
sizes: github, blog
theme: dark
accent: "#a71dd7"
background: dots
font: mono
---

# The Five-Line Dockerfile Cache **Rule**

@use title
@label Docker

Put stable OS setup at top, changing source at bottom

## Key takeaways

@use cards
@background plain

- :file-text: Fast iteration: Code edits take seconds
- :activity: Shared layers: Base image cached across projects
- :check: CI speed: Export cache to registry or GHA cache

## Quick reference

@use code

```text
1. FROM base image (changes rarely)
2. OS packages (changes rarely)
3. Lockfile + install (changes weekly)
4. Source code + build (changes every edit)
5. Final minimal runtime stage
```

## Action checklist

@use checklist
@background plain

- [x] Fast iteration checked
- [ ] Shared layers checked
- [ ] CI speed checked

## Save this **Docker** note

@use title
@background field

Put stable OS setup at top, changing source at bottom

@button Bookmark for later

```caption
Think of every Dockerfile line as a cache boundary — keep high-churn files last.

Put stable OS setup at top, changing source at bottom

#dockerfileorder #cachelayers
```
