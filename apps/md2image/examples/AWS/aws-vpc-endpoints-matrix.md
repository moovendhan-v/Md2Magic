---
app: md2image
version: 1
title: AWS Gateway vs Interface VPC Endpoints
sizes: instagram, linkedin
theme: light
accent: "#952a1d"
background: plain
font: clean
---

# AWS Gateway vs Interface VPC **Endpoints**

@use title
@label AWS

Know which private endpoint costs zero vs hourly ENIs

## Key takeaways

@use cards
@background dots

- :save: Count AZs: Interface bills per AZ plus GB processed
- :file-text: Skip unused: Remove idle endpoints in dev VPCs
- :activity: DNS private: Enable private DNS for seamless SDK use

## Quick reference

@use code

```text
Gateway ($0):    S3, DynamoDB
Interface (ENI): Secrets Manager, SQS, ECR, KMS, SSM
```

## Action checklist

@use checklist
@background dots

- [x] Count AZs checked
- [ ] Skip unused checked
- [ ] DNS private checked

## Save this **AWS** note

@use title
@background field

Know which private endpoint costs zero vs hourly ENIs

@button Bookmark for later

```caption
Memorize the two free Gateway endpoints (S3, DynamoDB) and use Interface endpoints selectively.

Know which private endpoint costs zero vs hourly ENIs

#vpcendpointgatewayvsinterface #aws
```
