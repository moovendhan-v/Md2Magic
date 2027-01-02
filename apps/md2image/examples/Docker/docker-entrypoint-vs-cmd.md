---
app: md2image
version: 1
title: ENTRYPOINT vs CMD in Dockerfiles
sizes: github, blog
theme: dark
accent: "#e92087"
background: paper
font: bold
---

# ENTRYPOINT vs CMD in **Dockerfiles**

@use title
@label Docker

Combine fixed executables with overridable default args

## Key takeaways

@use cards
@background plain

- :database: Override easy: docker run tool --version replaces CMD
- :server: Keep exec form: JSON brackets avoid /bin/sh wrapper
- :network: Debug fast: Override entrypoint with --entrypoint sh

## Quick reference

@use code

```dockerfile
ENTRYPOINT ["node", "cli.js"]
CMD ["--help"]
```

## Action checklist

@use checklist
@background plain

- [x] Override easy checked
- [ ] Keep exec form checked
- [ ] Debug fast checked

## Save this **Docker** note

@use title
@background field

Combine fixed executables with overridable default args

@button Bookmark for later

```caption
Use ENTRYPOINT for CLI tools and CMD for default flags users can easily override at run time.

Combine fixed executables with overridable default args

#entrypointvscmd #dockerfile
```
