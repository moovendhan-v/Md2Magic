---
app: md2image
version: 1
title: DynamoDB GSI vs LSI Trade-Offs
sizes: carousel, slide
theme: light
accent: "#231d9f"
background: paper
font: narrow
---

# DynamoDB GSI vs LSI **Trade-Offs**

@use title
@label NoSQL

Choose flexible Global Secondary Indexes for most apps

## Copy-paste pattern

@use code
@background plain

```text
GSI: add anytime, own PK/SK, eventual reads
LSI: create-only, same PK, 10GB partition limit
```

## Three things to remember

@use cards

- :circle-check: Default GSI: Almost always the right modern choice
- :layers: Project minimal: KEYS_ONLY or INCLUDE cuts cost
- :gauge: Check lag: GSIs replicate asynchronously

## Before you ship

@use checklist
@background plain

- [x] Default GSI checked
- [ ] Project minimal checked
- [ ] Check lag checked

## Save this **NoSQL** note

@use title
@background field

Choose flexible Global Secondary Indexes for most apps

@button Bookmark for later

```caption
GSIs can be added anytime with their own keys; LSIs lock at table creation with 10GB limits.

Choose flexible Global Secondary Indexes for most apps

#dynamodbgsivslsi #awsnosql
```
