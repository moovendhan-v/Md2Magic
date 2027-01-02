---
app: md2image
version: 1
title: Tier Log Storage to Slash Observability Bills
sizes: linkedin, carousel
theme: light
accent: "#1a36b7"
background: gradient
font: clean
---

# Tier Log Storage to Slash Observability **Bills**

@use title
@label Observability

Keep hot logs 14 days, archive cold compliance logs to S3

## Copy-paste pattern

@use code
@background plain

```text
Hot (fast search):  7-30 days (errors, traces)
Cold (S3 Parquet):  90-365 days (audit, compliance)
Query cold rarely:  Amazon Athena on demand
```

## Three things to remember

@use cards

- :server: Big savings: Cuts monthly monitoring bills sharply
- :network: Keep audit: Never shorten legally required trails
- :save: Drop junk: Stop shipping verbose 200 OK /healthz logs

## Before you ship

@use checklist
@background plain

- [x] Big savings checked
- [ ] Keep audit checked
- [ ] Drop junk checked

## Save this **Observability** note

@use title
@background field

Keep hot logs 14 days, archive cold compliance logs to S3

@button Bookmark for later

```caption
Stop paying premium SaaS search rates for six-month-old debug traces.

Keep hot logs 14 days, archive cold compliance logs to S3

#logretentiontiers #athena #finops
```
