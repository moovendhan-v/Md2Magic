---
app: md2video
version: 1
title: Kubernetes Ingress TLS Rules
format: square
theme: dark
accent: "#4383e5"
transition: cut
voice: af_heart
music: none
---

# Kubernetes Ingress TLS Rules

@use title

Terminate HTTPS cleanly with Ingress and cert-manager

@say Route multiple subdomains through one Ingress controller with automatic TLS certificates.

## Practical example

@use code

```yaml
spec:
  tls:
    - hosts: [api.example.com]
      secretName: api-tls
```

@say Terminate HTTPS cleanly with Ingress and cert-manager

## Step by step

@use steps

1. Annotations: Baseline current behavior first.
2. Gateway API: Make the smallest safe change.
3. Rate limit: Monitor after rollout.

@say Start by checking annotations.
@say Apply gateway api carefully.
@say Finish with rate limit and watch metrics.

## Remember this

@use cards

- :refresh-cw: Annotations: Set body size and timeout limits
- :eye: Gateway API: Consider modern replacement for new clusters
- :tag: Rate limit: Protect public endpoints at edge

@say Annotations, Set body size and timeout limits
@say Gateway API, Consider modern replacement for new clusters
@say Rate limit, Protect public endpoints at edge
