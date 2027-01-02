---
app: md2video
version: 1
title: Sign Container Images with Cosign
format: tall
theme: light
accent: "#4b11a2"
transition: fade
voice: bm_george
music: none
---

# Sign Container Images with Cosign

@use title

Verify images in prod came strictly from your CI

@say Sign built images keylessly via GitHub OIDC and Cosign so registries reject tampered tags.

## Why it matters

@use cards

- :check: Keyless OIDC: No long-lived signing key to guard
- :circle-check: Sign digest: Bind signature to immutable bytes
- :layers: Verify at deploy: Admission controller checks trust

@say Keyless OIDC, No long-lived signing key to guard
@say Sign digest, Bind signature to immutable bytes
@say Verify at deploy, Admission controller checks trust

## Quick snippet

@use terminal

```console
$ cosign sign ghcr.io/org/api@sha256:abc...
```

@say Sign built images keylessly via GitHub OIDC and Cosign so registries reject tampered tags.

## The takeaway

@use words

Verify images in prod came strictly from your CI

@say Keep sign container images with cosign simple, repeatable, and verified in CI.
