---
app: md2image
version: 1
title: API Query Parameter Design Checklist
sizes: story, instagram
theme: light
accent: "#181d90"
background: glow
font: clean
---

# API Query Parameter Design **Checklist**

@use title
@label APIs

Keep filter, sort, search, and pagination consistent

## Step by step

@use steps
@background plain

1. Uniform feel: Learn one endpoint, know them all
2. Strict parse: Reject unknown query params cleanly
3. Document bounds: State min/max limit in OpenAPI

## At a glance

@use code

```text
Pagination: ?limit=20&cursor=...
Sorting:    ?sort=-created_at
Filtering:  ?status=open&assignee=me
Search:     ?q=timeout
```

## Quick check

@use checklist
@background plain

- [x] Uniform feel checked
- [ ] Strict parse checked
- [ ] Document bounds checked

## Keep it **simple**

@use punch

```caption
Standardize parameter names across every list endpoint so your API feels handcrafted.

Keep filter, sort, search, and pagination consistent

#apiqueryparams #restconventions
```
