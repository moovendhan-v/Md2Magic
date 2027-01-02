---
app: md2video
version: 1
title: PrivateLink VPC Endpoints
format: square
theme: light
accent: "#17c469"
transition: cut
voice: bf_emma
music: none
---

# PrivateLink VPC Endpoints

@use title

Reach S3 and DynamoDB without leaving the VPC

@say Keep AWS service traffic on the private AWS network using Gateway and Interface VPC Endpoints.

## Practical example

@use code

```hcl
resource "aws_vpc_endpoint" "s3" {
  vpc_id       = aws_vpc.main.id
  service_name = "com.amazonaws.us-east-1.s3"
}
```

@say Reach S3 and DynamoDB without leaving the VPC

## Step by step

@use steps

1. Gateway endpoint: Baseline current behavior first.
2. Interface endpoint: Make the smallest safe change.
3. Lower NAT bill: Monitor after rollout.

@say Start by checking gateway endpoint.
@say Apply interface endpoint carefully.
@say Finish with lower nat bill and watch metrics.

## Remember this

@use cards

- :layers: Gateway endpoint: Free for S3 and DynamoDB
- :gauge: Interface endpoint: PrivateLink ENI per AZ
- :clock: Lower NAT bill: Skip NAT data processing fees

@say Gateway endpoint, Free for S3 and DynamoDB
@say Interface endpoint, PrivateLink ENI per AZ
@say Lower NAT bill, Skip NAT data processing fees
