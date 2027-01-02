---
app: md2video
version: 1
title: Query API JSON Fast with jq
format: wide
theme: light
accent: "#164ea7"
transition: sheet
voice: bm_george
music: none
---

# Query API JSON Fast with jq

@use title

Filter, reshape, and aggregate JSON right in the terminal

@say Pipe curl or log files into jq instead of writing throwaway scripts to inspect payloads.

## Key points to watch

@use cards

- :clock: Raw strings: Pass -r to drop surrounding quotes
- :refresh-cw: Slurp files: Use -s to aggregate JSON arrays
- :eye: Safe CI: Exit non-zero on missing fields with -e

@say Raw strings, Pass -r to drop surrounding quotes
@say Slurp files, Use -s to aggregate JSON arrays
@say Safe CI, Exit non-zero on missing fields with -e

## Practical example

@use terminal

```console
$ curl -s https://api.example.com/jobs | jq '.items[] | select(.status=="failed") | .id'
```

@say Filter, reshape, and aggregate JSON right in the terminal

## Rollout checklist

@use checklist

- [x] Raw strings verified in staging
- [ ] Slurp files verified in staging
- [ ] Safe CI verified in staging

@say Confirm raw strings and slurp files before shipping.
