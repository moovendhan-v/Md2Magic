---
app: md2video
version: 1
title: Contract-First OpenAPI Design
format: wide
theme: light
accent: "#bf4b12"
transition: dip
voice: bf_emma
music: none
---

# Contract-First OpenAPI Design

@use title

Generate types, mocks, and docs from one spec

@say Write the OpenAPI YAML before coding controllers so frontend and backend build in parallel.

## Key points to watch

@use cards

- :file-text: Single source: Docs, SDKs, and validation stay synced
- :activity: Mock instantly: Unblock frontend teams on day one
- :check: Catch drift: Fail CI on breaking spec diffs

@say Single source, Docs, SDKs, and validation stay synced
@say Mock instantly, Unblock frontend teams on day one
@say Catch drift, Fail CI on breaking spec diffs

## Practical example

@use code

```yaml
paths:
  /v1/users/{id}:
    get:
      responses:
        "200": { description: User found }
```

@say Generate types, mocks, and docs from one spec

## Rollout checklist

@use checklist

- [x] Single source verified in staging
- [ ] Mock instantly verified in staging
- [ ] Catch drift verified in staging

@say Confirm single source and mock instantly before shipping.
