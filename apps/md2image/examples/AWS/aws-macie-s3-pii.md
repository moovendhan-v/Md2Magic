---
app: md2image
version: 1
title: Find Forgotten PII in S3 with Macie
sizes: linkedin, x
theme: dark
accent: "#2144de"
background: corner
font: bold
---

# Find Forgotten PII in S3 with **Macie**

@use title
@label AWS

Scan public or archive buckets for accidental secrets or IDs

## Step by step

@use steps
@background plain

1. Targeted jobs: Scope scans to critical buckets first
2. Fix at source: Stop logging raw PII upstream
3. Auto notify: Route findings via EventBridge

## At a glance

@use code

```text
Spot leaked: emails, phone numbers, credit cards, API keys
Pair with: Block Public Access + lifecycle expiry
```

## Quick check

@use checklist
@background plain

- [x] Targeted jobs checked
- [ ] Fix at source checked
- [ ] Auto notify checked

## Keep it **simple**

@use punch

```caption
Run targeted discovery jobs before compliance audits to spot sensitive data in S3 logs.

Scan public or archive buckets for accidental secrets or IDs

#awsmacie #s3pii #datasecurity
```
