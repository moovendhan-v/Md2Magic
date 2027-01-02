---
app: md2image
version: 1
title: Observe Libraries Zero-Overhead with Diagnostics
sizes: story, instagram
theme: dark
accent: "#2adfc4"
background: paper
font: bold
---

# Observe Libraries Zero-Overhead with **Diagnostics**

@use title
@label Node

Know how Node APM tools hook fetch and SQL safely

## Step by step

@use steps
@background plain

1. Cleaner stack: No fragile wrapper patches on internals
2. Standard API: Powers modern OpenTelemetry Node SDK
3. Debug tool: Inspect DNS, TCP, and HTTP lifecycle

## At a glance

@use code

```text
App -> Node http/undici -> diagnostics_channel -> OTel / APM
Zero cost when no subscriber is attached!
```

## Quick check

@use checklist
@background plain

- [x] Cleaner stack checked
- [ ] Standard API checked
- [ ] Debug tool checked

## Keep it **simple**

@use punch

```caption
Built-in diagnostics_channel lets observability tools subscribe without monkey-patching core.

Know how Node APM tools hook fetch and SQL safely

#diagnosticschannel #nodeapm
```
