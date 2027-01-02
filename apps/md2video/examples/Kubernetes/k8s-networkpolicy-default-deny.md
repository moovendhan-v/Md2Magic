---
app: md2video
version: 1
title: Default-Deny NetworkPolicy
format: tall
theme: light
accent: "#13b453"
transition: zoom
voice: bm_george
music: none
---

# Default-Deny NetworkPolicy

@use title

Stop lateral movement across Kubernetes namespaces

@say Start each namespace with a default-deny NetworkPolicy and allow only required service paths.

## Why it matters

@use cards

- :database: Zero trust: Pods talk only where explicitly allowed
- :server: DNS egress: Remember to allow UDP/TCP port 53
- :network: CNI support: Verify Cilium or Calico enforces rules

@say Zero trust, Pods talk only where explicitly allowed
@say DNS egress, Remember to allow UDP/TCP port 53
@say CNI support, Verify Cilium or Calico enforces rules

## Quick snippet

@use code

```yaml
spec:
  podSelector: {}
  policyTypes: ["Ingress", "Egress"]
```

@say Start each namespace with a default-deny NetworkPolicy and allow only required service paths.

## The takeaway

@use words

Stop lateral movement across Kubernetes namespaces

@say Keep default-deny networkpolicy simple, repeatable, and verified in CI.
