---
app: md2video
version: 1
title: Accept User File Uploads Safely
format: tall
theme: dark
accent: "#5a1eeb"
transition: zoom
voice: af_heart
music: none
---

# Accept User File Uploads Safely

@use title

Verify magic bytes, rename to UUID, and serve off-domain

@say Never trust file extensions or Content-Type headers when storing and serving user uploads.

## Why it matters

@use cards

- :save: Magic bytes: Inspect actual file header signature
- :file-text: Off-domain host: Serve from separate bucket domain
- :activity: No SVG inline: SVGs can execute embedded JavaScript

@say Magic bytes, Inspect actual file header signature
@say Off-domain host, Serve from separate bucket domain
@say No SVG inline, SVGs can execute embedded JavaScript

## Quick snippet

@use code

```ts
const key = `uploads/${crypto.randomUUID()}.bin`;
// Serve with Content-Disposition: attachment
```

@say Never trust file extensions or Content-Type headers when storing and serving user uploads.

## The takeaway

@use words

Verify magic bytes, rename to UUID, and serve off-domain

@say Keep accept user file uploads safely simple, repeatable, and verified in CI.
