---
app: md2image
version: 1
title: Why Teams Move from Ingress to Gateway API
sizes: github, blog
theme: dark
accent: "#d76947"
background: plain
font: mono
---

# Why Teams Move from Ingress to Gateway **API**

@use title
@label Kubernetes

Standardize routing, splits, and TLS without annotation sprawl

## Key takeaways

@use cards
@background dots

- :clock: Native canary: Weighted traffic splitting built in
- :refresh-cw: Team separation: Platform owns Gateway, devs own HTTPRoute
- :eye: Portable: Works across Cilium, Envoy, Nginx, AWS

## Quick reference

@use code

```text
Ingress:     one resource + custom vendor annotations
Gateway API: GatewayClass / Gateway / HTTPRoute
```

## Action checklist

@use checklist
@background dots

- [x] Native canary checked
- [ ] Team separation checked
- [ ] Portable checked

## Save this **Kubernetes** note

@use title
@background field

Standardize routing, splits, and TLS without annotation sprawl

@button Bookmark for later

```caption
Compare role-oriented Gateway API resources against vendor-specific Ingress annotations.

Standardize routing, splits, and TLS without annotation sprawl

#gatewayapi #httproute #ingressreplacement
```
