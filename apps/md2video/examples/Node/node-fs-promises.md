---
app: md2video
version: 1
title: Use node:fs/promises, Never Sync in APIs
format: wide
theme: light
accent: "#33aa1d"
transition: dip
voice: bf_emma
music: none
---

# Use node:fs/promises, Never Sync in APIs

@use title

Keep request handlers non-blocking under concurrent load

@say Replace readFileSync with async fs/promises inside every HTTP route and background worker.

## Key points to watch

@use cards

- :database: Sync blocks all: Freezes every concurrent user request
- :server: Startup ok: Sync reads fine strictly at module boot
- :network: Prefer streams: Use createReadStream for large files

@say Sync blocks all, Freezes every concurrent user request
@say Startup ok, Sync reads fine strictly at module boot
@say Prefer streams, Use createReadStream for large files

## Practical example

@use diff

```diff
-const data = fs.readFileSync("report.csv", "utf8");
+const data = await fs.promises.readFile("report.csv", "utf8");
```

@say Keep request handlers non-blocking under concurrent load

## Rollout checklist

@use checklist

- [x] Sync blocks all verified in staging
- [ ] Startup ok verified in staging
- [ ] Prefer streams verified in staging

@say Confirm sync blocks all and startup ok before shipping.
