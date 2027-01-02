---
app: md2image
version: 1
title: Pick the right Route 53 policy
sizes: carousel
theme: dark
accent: "#075985"
background: dots
font: bold
---

# Pick the right<br>**Route 53** policy

@use title
@label AWS Networking

Five DNS routing modes and when to use each one

## Compare routing policies

@use compare
@background plain

| Policy | How it picks target | Typical use |
| --- | --- | --- |
| Simple | Single record | Basic websites |
| Weighted | Percent split | Canary testing |
| Latency | Fastest region | Global APIs |
| Failover | Primary + backup | Active-passive DR |
| Geolocation | User country | Data residency |

## Canary traffic split example

@use code

```hcl dns.tf
resource "aws_route53_record" "api_canary" {
  name    = "api.example.com"
  type    = "A"
  weighted_routing_policy { weight = 10 }
  set_identifier = "v2"
}
```

## DNS gotchas to remember

@use cards

- :clock: TTL caching: Clients ignore instant DNS switches until TTL expires
- :activity: Health checks: Pair failover with real HTTP /health checks
- :check: Alias records: Zero charge for AWS ALB and CloudFront roots

## Pair DNS with health checks

@use checklist
@background plain

- [x] Lower TTL before planned cutovers
- [x] Test failover with a simulated outage
- [ ] Keep DNSSEC enabled where supported

## Route users **close & safe**

@use title
@background field

Start simple, add weighted splits for migrations, and test failover before you need it.

@button Save for AWS cert prep

```caption
Route 53 gives you traffic management right at the DNS layer. Remember TTL caching lags changes — for instant rollbacks inside one region, pair DNS with load balancer target weights.

#aws #route53 #dns #saa
```
