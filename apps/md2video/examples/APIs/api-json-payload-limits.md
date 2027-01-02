---
app: md2video
version: 1
title: Cap Request Body Sizes Early
format: wide
theme: light
accent: "#7fb611"
transition: sheet
voice: bf_emma
music: none
---

# Cap Request Body Sizes Early

@use title

Block megabyte JSON bombs before parsing exhausts RAM

@say Configure tight per-route body size limits so abusive payloads fail fast with 413.

## Key points to watch

@use cards

- :database: Small default: Most JSON APIs fit under 100 KB
- :server: Exception route: Allow larger caps only on upload endpoints
- :network: Use presigned URLs: Push big files straight to S3

@say Small default, Most JSON APIs fit under 100 KB
@say Exception route, Allow larger caps only on upload endpoints
@say Use presigned URLs, Push big files straight to S3

## Practical example

@use code

```ts
app.use(express.json({ limit: "100kb" }));
```

@say Block megabyte JSON bombs before parsing exhausts RAM

## Rollout checklist

@use checklist

- [x] Small default verified in staging
- [ ] Exception route verified in staging
- [ ] Use presigned URLs verified in staging

@say Confirm small default and exception route before shipping.
