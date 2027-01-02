---
app: md2video
version: 1
title: Debug DNS Propagation with dig +short
format: wide
theme: dark
accent: "#8d35e9"
transition: dip
voice: af_heart
music: none
---

# Debug DNS Propagation with dig +short

@use title

Check exact A, CNAME, MX, and TXT records directly

@say Query authoritative nameservers with dig instead of blaming your browser cache.

## Key points to watch

@use cards

- :tag: Bypass cache: Pass @1.1.1.1 or @8.8.8.8
- :database: Check TTL: See remaining seconds before refresh
- :server: Trace full: Use dig +trace to debug delegation

@say Bypass cache, Pass @1.1.1.1 or @8.8.8.8
@say Check TTL, See remaining seconds before refresh
@say Trace full, Use dig +trace to debug delegation

## Practical example

@use terminal

```console
$ dig +short A www.cybertechmind.com
$ dig @1.1.1.1 +short TXT cybertechmind.com
```

@say Check exact A, CNAME, MX, and TXT records directly

## Rollout checklist

@use checklist

- [x] Bypass cache verified in staging
- [ ] Check TTL verified in staging
- [ ] Trace full verified in staging

@say Confirm bypass cache and check ttl before shipping.
