---
app: md2image
version: 1
title: Cut Surprise AWS NAT Gateway Bills
sizes: story, instagram
theme: light
accent: "#bf1273"
background: gradient
font: clean
---

# Cut Surprise AWS NAT Gateway **Bills**

@use title
@label AWS

Stop paying per-GB fees on internal S3 and ECR pulls

## Step by step

@use steps
@background plain

1. Free endpoints: S3 and DynamoDB Gateway Endpoints cost $0
2. ECR pulls add up: Large images burn NAT bandwidth
3. Single-AZ dev: Save two NATs in non-prod VPCs

## At a glance

@use code

```text
App -> S3/DynamoDB Gateway Endpoint ($0/GB)
App -> NAT Gateway (per-hour + per-GB charge)
```

## Quick check

@use checklist
@background plain

- [x] Free endpoints checked
- [ ] ECR pulls add up checked
- [ ] Single-AZ dev checked

## Keep it **simple**

@use punch

```caption
Route S3, DynamoDB, and ECR traffic through VPC Endpoints instead of NAT Gateways.

Stop paying per-GB fees on internal S3 and ECR pulls

#natgatewaycost #vpcendpoint #awsfinops
```
