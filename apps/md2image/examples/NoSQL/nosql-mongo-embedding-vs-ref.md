---
app: md2image
version: 1
title: MongoDB Embed vs Reference Decision Guide
sizes: linkedin, carousel
theme: light
accent: "#27aa4d"
background: gradient
font: clean
---

# MongoDB Embed vs Reference Decision **Guide**

@use title
@label NoSQL

Model documents for the queries you run most often

## Copy-paste pattern

@use code
@background plain

```text
Embed:     1-to-few, read together, rarely updated alone
Reference: unbounded lists, shared across many docs
```

## Three things to remember

@use cards

- :server: Watch 16MB: Never embed endless comments or logs
- :network: Avoid excess joins: $lookup hurts latency at scale
- :save: Snapshot values: Embed price inside historical orders

## Before you ship

@use checklist
@background plain

- [x] Watch 16MB checked
- [ ] Avoid excess joins checked
- [ ] Snapshot values checked

## Save this **NoSQL** note

@use title
@background field

Model documents for the queries you run most often

@button Bookmark for later

```caption
Embed tightly owned small sub-documents; reference shared or unbounded growing entities.

Model documents for the queries you run most often

#mongodbembedvsreference #modeling
```
