---
app: md2video
version: 1
title: Commit .terraform.lock.hcl Always
format: tall
theme: dark
accent: "#d3d73c"
transition: fade
voice: am_michael
music: none
---

# Commit .terraform.lock.hcl Always

@use title

Guarantee identical provider binaries across CI and laptops

@say Check in the provider dependency lock file so upgrades happen intentionally in PRs.

## Why it matters

@use cards

- :server: Pin checksums: Blocks tampered provider downloads
- :network: Cross-OS hashes: Include linux_amd64 and darwin_arm64
- :save: Reproducible: Same plan behavior for every teammate

@say Pin checksums, Blocks tampered provider downloads
@say Cross-OS hashes, Include linux_amd64 and darwin_arm64
@say Reproducible, Same plan behavior for every teammate

## Quick snippet

@use terminal

```console
$ terraform init -upgrade
$ git add .terraform.lock.hcl
```

@say Check in the provider dependency lock file so upgrades happen intentionally in PRs.

## The takeaway

@use words

Guarantee identical provider binaries across CI and laptops

@say Keep commit .terraform.lock.hcl always simple, repeatable, and verified in CI.
