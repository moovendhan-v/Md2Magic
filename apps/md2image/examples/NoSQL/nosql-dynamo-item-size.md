---
app: md2image
version: 1
title: Keep DynamoDB Items Small (< 400KB)
sizes: square, linkedin
theme: dark
accent: "#d67e51"
background: gradient
font: bold
---

# Keep DynamoDB Items Small (< **400KB)**

@use title
@label NoSQL

Store large JSON blobs or files in S3, save the key in DynamoDB

## Step by step

@use steps
@background plain

1. Cut bill: Smaller items consume fewer RCUs and WCUs
2. No bloat: Keeps hot partitions fast and predictable
3. Verify size: Check byte length before PutItem

## At a glance

@use code

```text
Small metadata (IDs, status, timestamps) -> DynamoDB
Large files / huge JSON payloads         -> S3 pointer
```

## Quick check

@use checklist
@background plain

- [x] Cut bill checked
- [ ] No bloat checked
- [ ] Verify size checked

## Keep it **simple**

@use punch

```caption
DynamoDB enforces a strict 400KB item ceiling and charges WCU per 1KB written.

Store large JSON blobs or files in S3, save the key in DynamoDB

#dynamodb400kblimit #s3pointer
```
