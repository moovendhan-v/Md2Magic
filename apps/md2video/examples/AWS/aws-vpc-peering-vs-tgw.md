---
app: md2video
version: 1
title: VPC Peering vs Transit Gateway
format: wide
theme: dark
accent: "#c64a2f"
transition: sheet
voice: am_michael
music: none
---

# VPC Peering vs Transit Gateway

@use title

Choose the right multi-VPC networking model

@say Compare point-to-point VPC Peering with hub-and-spoke Transit Gateway for scaling AWS accounts.

## Key points to watch

@use cards

- :circle-check: Small mesh: Peering fits under five VPCs
- :layers: Large org: Transit Gateway avoids mesh sprawl
- :gauge: CIDR plan: Keep ranges non-overlapping

@say Small mesh, Peering fits under five VPCs
@say Large org, Transit Gateway avoids mesh sprawl
@say CIDR plan, Keep ranges non-overlapping

## Practical example

@use code

```hcl
resource "aws_ec2_transit_gateway" "hub" {
  description = "Shared network hub"
}
```

@say Choose the right multi-VPC networking model

## Rollout checklist

@use checklist

- [x] Small mesh verified in staging
- [ ] Large org verified in staging
- [ ] CIDR plan verified in staging

@say Confirm small mesh and large org before shipping.
