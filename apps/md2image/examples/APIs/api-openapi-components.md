---
app: md2image
version: 1
title: DRY Up OpenAPI Specs with $ref Components
sizes: square, linkedin
theme: dark
accent: "#e82c7a"
background: grid
font: mono
---

# DRY Up OpenAPI Specs with $ref **Components**

@use title
@label APIs

Reuse shared schemas, errors, and headers cleanly

## Step by step

@use steps
@background plain

1. Consistent SDKs: Shared types generate cleanly
2. Less drift: Fix one field description in one place
3. Lint specs: Run Spectral or Redocly in CI

## At a glance

@use code

```yaml
components:
  schemas:
    Problem: { type: object, required: [title, status] }
```

## Quick check

@use checklist
@background plain

- [x] Consistent SDKs checked
- [ ] Less drift checked
- [ ] Lint specs checked

## Keep it **simple**

@use punch

```caption
Define Error, Pagination, and Auth schemas once in components/ so specs stay compact and accurate.

Reuse shared schemas, errors, and headers cleanly

#openapicomponents #ref #dryspec
```
