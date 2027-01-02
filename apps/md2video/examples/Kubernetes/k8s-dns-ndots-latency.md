---
app: md2video
version: 1
title: Fix Kubernetes ndots:5 DNS Slowness
format: tall
theme: dark
accent: "#1bda7f"
transition: fade
voice: am_michael
music: none
---

# Fix Kubernetes ndots:5 DNS Slowness

@use title

Stop every external lookup firing five DNS queries

@say Tune dnsConfig ndots when pods call many external APIs to cut CoreDNS load and tail latency.

## Why it matters

@use cards

- :circle-check: Default ndots:5: Tries cluster search domains first
- :layers: CoreDNS relief: Drops unnecessary NXDOMAIN lookups
- :gauge: Trailing dot: FQDNs with final dot bypass search list

@say Default ndots,5, Tries cluster search domains first
@say CoreDNS relief, Drops unnecessary NXDOMAIN lookups
@say Trailing dot, FQDNs with final dot bypass search list

## Quick snippet

@use code

```yaml
dnsConfig:
  options:
    - { name: ndots, value: "2" }
```

@say Tune dnsConfig ndots when pods call many external APIs to cut CoreDNS load and tail latency.

## The takeaway

@use words

Stop every external lookup firing five DNS queries

@say Keep fix kubernetes ndots:5 dns slowness simple, repeatable, and verified in CI.
