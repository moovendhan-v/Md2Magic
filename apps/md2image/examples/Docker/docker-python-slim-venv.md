---
app: md2image
version: 1
title: Clean Python Dockerfiles with uv & venv
sizes: instagram, linkedin
theme: dark
accent: "#bbda58"
background: glow
font: mono
---

# Clean Python Dockerfiles with uv & **venv**

@use title
@label Docker

Cut image size and keep packages isolated in containers

## Key takeaways

@use cards
@background plain

- :check: Fast rebuilds: Code edits skip reinstalling wheels
- :circle-check: Slim base: Avoids musl compile pain on numpy/psycopg
- :layers: Non-root user: Add unprivileged UID before CMD

## Quick reference

@use code

```dockerfile
FROM python:3.12-slim
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev
```

## Action checklist

@use checklist
@background plain

- [x] Fast rebuilds checked
- [ ] Slim base checked
- [ ] Non-root user checked

## Save this **Docker** note

@use title
@background field

Cut image size and keep packages isolated in containers

@button Bookmark for later

```caption
Copy pyproject.toml and uv.lock first so Python dependency layers stay warm across code edits.

Cut image size and keep packages isolated in containers

#pythondockerfile #uv #slim
```
