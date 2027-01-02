---
app: md2video
version: 1
title: Pipe Large Files with stream/promises
format: wide
theme: light
accent: "#b53426"
transition: wipe
voice: bm_george
music: none
---

# Pipe Large Files with stream/promises

@use title

Avoid out-of-memory crashes from readFile on big files

@say Use stream pipeline() so Node streams chunks with automatic backpressure and error cleanup.

## Key points to watch

@use cards

- :layers: Flat RAM: Processes gigabyte files in tiny buffers
- :gauge: Clean errors: Destroys every stream if one fails
- :clock: Backpressure: Fast readers wait for slow disks

@say Flat RAM, Processes gigabyte files in tiny buffers
@say Clean errors, Destroys every stream if one fails
@say Backpressure, Fast readers wait for slow disks

## Practical example

@use code

```ts
import { pipeline } from "node:stream/promises";
await pipeline(fs.createReadStream(src), createGzip(), fs.createWriteStream(dst));
```

@say Avoid out-of-memory crashes from readFile on big files

## Rollout checklist

@use checklist

- [x] Flat RAM verified in staging
- [ ] Clean errors verified in staging
- [ ] Backpressure verified in staging

@say Confirm flat ram and clean errors before shipping.
