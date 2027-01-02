---
app: md2image
version: 1
title: Understand East-West vs North-South Traffic
sizes: square, linkedin
theme: light
accent: "#580fa3"
background: plain
font: clean
---

# Understand East-West vs North-South **Traffic**

@use title
@label SystemDesign

Secure internal service calls just as carefully as public APIs

## Step by step

@use steps
@background dots

1. Encrypt both: Use TLS/mTLS on internal traffic too
2. Least privilege: Scope service-to-service IAM/policies
3. Trace across: Forward traceparent on every internal hop

## At a glance

@use code

```text
North-South: User <-> CDN / WAF / ALB <-> API
East-West:   API <-> Orders <-> Payments <-> DB
```

## Quick check

@use checklist
@background dots

- [x] Encrypt both checked
- [ ] Least privilege checked
- [ ] Trace across checked

## Keep it **simple**

@use punch

```caption
North-south crosses your internet edge; east-west flows between internal microservices.

Secure internal service calls just as carefully as public APIs

#northsoutheastwest #networkdesign
```
