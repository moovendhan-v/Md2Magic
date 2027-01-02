---
app: md2image
version: 1
title: AWS VPC public vs private subnets
sizes: infographic, carousel
theme: light
accent: "#d97706"
background: plain
font: clean
---

# AWS **public vs private**<br>subnets explained

@use title
@label AWS networking

Where your load balancer, containers, and databases belong

## Reference VPC layout

@use diagram

```md2arch
diagram architecture
direction right

pub "Public Subnet" [icon: aws-elb]
app "Private App" [icon: aws-ecs]
db "Private DB" [icon: aws-rds]
nat "NAT Gateway" [icon: aws-vpc]

1. pub -> app : Allowed traffic
2. app -> db : Port 5432 only
3. app -> nat : Outbound updates
```

## Compare subnet access

@use compare
@background dots

| Property | Public | Private |
| --- | --- | --- |
| Internet Gateway route | yes | no |
| Public IP assigned | yes | no |
| Load balancer or bastion | yes | no |
| App containers & RDS | no | yes |

## What goes where?

@use cards

- :network: Public subnet: Load balancer and NAT Gateway only
- :server: Private app subnet: ECS tasks, Lambdas, and APIs
- :database: Isolated DB subnet: RDS and ElastiCache with zero egress

## Security group rules to check

@use checklist
@background plain

- [x] ALB allows HTTPS 443 from internet
- [x] App SG accepts traffic only from ALB SG
- [ ] Database SG accepts traffic only from App SG
- [ ] VPC Flow Logs enabled for troubleshooting

## Default to **private**

@use title
@background field

Give a resource a public IP only when browsers must connect to it directly.

@button Bookmark for architecture reviews

```caption
A common AWS mistake is launching databases or backend containers inside a public subnet. Keep only load balancers and NAT Gateways public, and lock down everything else with Security Group references.

#aws #cloud #vpc #devops
```
