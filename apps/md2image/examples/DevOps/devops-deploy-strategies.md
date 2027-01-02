---
app: md2image
version: 1
title: Four Deployment Strategies Compared
sizes: linkedin, carousel
theme: dark
accent: "#2edb24"
background: corner
font: mono
---

# Four Deployment Strategies **Compared**

@use title
@label DevOps

Pick Rolling, Blue-Green, Canary, or Recreate cleanly

## Copy-paste pattern

@use code
@background plain

```text
Recreate:   brief downtime, simplest (dev only)
Rolling:    zero downtime, mixed versions briefly
Blue-Green: instant switch/rollback, 2x brief cost
Canary:     smallest blast radius, automated metrics
```

## Three things to remember

@use cards

- :network: Match stakes: Canary for checkout, rolling for internal
- :save: Schema first: Always keep DB backward compatible
- :file-text: Automate checks: Abort rollouts on 5xx spikes

## Before you ship

@use checklist
@background plain

- [x] Match stakes checked
- [ ] Schema first checked
- [ ] Automate checks checked

## Save this **DevOps** note

@use title
@background field

Pick Rolling, Blue-Green, Canary, or Recreate cleanly

@button Bookmark for later

```caption
Visual matrix comparing downtime, rollback speed, compute cost, and complexity.

Pick Rolling, Blue-Green, Canary, or Recreate cleanly

#deploymentstrategies #canary #bluegreen
```
