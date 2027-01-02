---
app: md2image
version: 1
title: Automate Schema Drift Checks in CI
sizes: github, blog
theme: dark
accent: "#17e87f"
background: corner
font: bold
---

# Automate Schema Drift Checks in **CI**

@use title
@label Databases

Ensure migration history matches live production tables

## Key takeaways

@use cards
@background plain

- :network: Zero mystery: Catches ad-hoc hotfix ALTERs immediately
- :save: Clean onboarding: New devs spin identical local DBs
- :file-text: Version control: Every index and constraint lives in Git

## Quick reference

@use code

```text
Migrations -> empty DB -> schema dump
Staging DB -> schema dump
Diff should be empty!
```

## Action checklist

@use checklist
@background plain

- [x] Zero mystery checked
- [ ] Clean onboarding checked
- [ ] Version control checked

## Save this **Databases** note

@use title
@background field

Ensure migration history matches live production tables

@button Bookmark for later

```caption
Run automated schema comparisons between fresh migrated DBs and staging snapshots.

Ensure migration history matches live production tables

#schemadrift #databaseci #migrations
```
