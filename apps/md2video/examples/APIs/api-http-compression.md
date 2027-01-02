---
app: md2video
version: 1
title: Enable Brotli and Gzip for JSON APIs
format: square
theme: dark
accent: "#7d3cec"
transition: cut
voice: am_michael
music: none
---

# Enable Brotli and Gzip for JSON APIs

@use title

Shrink large API payloads over slow mobile networks

@say Negotiate Brotli or Gzip at your CDN or reverse proxy while skipping tiny responses.

## Practical example

@use code

```http
Content-Encoding: br
Vary: Accept-Encoding
```

@say Shrink large API payloads over slow mobile networks

## Step by step

@use steps

1. Skip tiny bodies: Baseline current behavior first.
2. Vary header: Make the smallest safe change.
3. CPU check: Monitor after rollout.

@say Start by checking skip tiny bodies.
@say Apply vary header carefully.
@say Finish with cpu check and watch metrics.

## Remember this

@use cards

- :refresh-cw: Skip tiny bodies: Compression overhead hurts < 1KB
- :eye: Vary header: Required so CDNs cache both encodings
- :tag: CPU check: Prefer static compression for assets

@say Skip tiny bodies, Compression overhead hurts < 1KB
@say Vary header, Required so CDNs cache both encodings
@say CPU check, Prefer static compression for assets
