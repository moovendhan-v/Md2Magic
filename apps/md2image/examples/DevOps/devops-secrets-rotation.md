---
app: md2image
version: 1
title: Zero-Downtime Secret Rotation Pattern
sizes: github, blog
theme: dark
accent: "#2b26d9"
background: corner
font: bold
---

# Zero-Downtime Secret Rotation **Pattern**

@use title
@label DevOps

Support old + new keys together so swaps never drop traffic

## Key takeaways

@use cards
@background plain

- :network: Zero outage: Zero abrupt 401 storms during rotation
- :save: Practice once: Test rotation in staging before real need
- :file-text: Automate DB: Use Secrets Manager rotation for RDS

## Quick reference

@use code

```text
1. Add new key alongside active old key (verify both)
2. Switch signing/writers to new key
3. Wait past max token TTL
4. Remove old key safely
```

## Action checklist

@use checklist
@background plain

- [x] Zero outage checked
- [ ] Practice once checked
- [ ] Automate DB checked

## Save this **DevOps** note

@use title
@background field

Support old + new keys together so swaps never drop traffic

@button Bookmark for later

```caption
Use dual-key grace windows whenever rotating API keys, JWT signing secrets, or webhook secrets.

Support old + new keys together so swaps never drop traffic

#secretrotation #dualkey #zerodowntime
```
