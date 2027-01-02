---
app: md2image
version: 1
title: ALB vs NLB: Pick the Right AWS Load Balancer
sizes: linkedin, carousel
theme: dark
accent: "#d350e2"
background: glow
font: mono
---

# ALB vs NLB: Pick the Right AWS Load **Balancer**

@use title
@label AWS

Use Layer 7 HTTP routing or ultra-fast Layer 4 TCP

## Copy-paste pattern

@use code
@background plain

```text
ALB (Layer 7): paths, hosts, headers, WAF, OIDC
NLB (Layer 4): static Elastic IP, TCP/UDP, ultra low latency
```

## Three things to remember

@use cards

- :check: Web APIs: ALB handles TLS, headers, and WAF natively
- :circle-check: PrivateLink: NLB backs Interface VPC Endpoints
- :layers: Combine cleanly: NLB in front of ALB when needed

## Before you ship

@use checklist
@background plain

- [x] Web APIs checked
- [ ] PrivateLink checked
- [ ] Combine cleanly checked

## Save this **AWS** note

@use title
@background field

Use Layer 7 HTTP routing or ultra-fast Layer 4 TCP

@button Bookmark for later

```caption
Choose ALB for path/host HTTP routing and NLB for static IPs, UDP, or extreme low latency.

Use Layer 7 HTTP routing or ultra-fast Layer 4 TCP

#albvsnlb #awsloadbalancer
```
