---
app: md2image
version: 1
title: Cache npm Packages with CodeArtifact
sizes: story, instagram
theme: light
accent: "#8e19c2"
background: grid
font: narrow
---

# Cache npm Packages with **CodeArtifact**

@use title
@label AWS

Shield CI builds from external registry outages

## Step by step

@use steps
@background plain

1. IAM auth: Temporary tokens via OIDC — no static keys
2. Outage buffer: Builds stay green if upstream blips
3. Package rules: Block unauthorized external pulls

## At a glance

@use code

```text
CI Runner -> CodeArtifact (cached + private scopes) -> npmjs
```

## Quick check

@use checklist
@background plain

- [x] IAM auth checked
- [ ] Outage buffer checked
- [ ] Package rules checked

## Keep it **simple**

@use punch

```caption
Mirror public npm/PyPI packages and host private scopes securely inside AWS CodeArtifact.

Shield CI builds from external registry outages

#awscodeartifact #privatenpm #ci
```
