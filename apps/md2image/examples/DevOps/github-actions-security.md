---
app: md2image
version: 1
title: Harden GitHub Actions workflows today
sizes: carousel
theme: dark
accent: "#14532d"
background: glow
font: bold
---

# Harden **GitHub Actions**<br>workflows today

@use title
@label CI Security

Your CI pipeline holds production keys — lock it down

## Lock default token permissions

@use code

```yaml workflow.yml
permissions:
  contents: read

steps:
  - uses: actions/checkout@34e114876b0b11c390a56381ad16ebd13914f8d5 # v4
    with:
      persist-credentials: false
```

## Four common CI vulnerabilities

@use cards

- :lock: Broad GITHUB_TOKEN: Default write permissions risk repo takeover
- :tag: Mutable action tags: Tags like @v4 can move; pin full commit SHAs
- :circle-x: Expression injection: Never interpolate PR titles inside run:
- :eye: Unpinned secrets: Avoid pull_request_target with untrusted checkout

## Pass untrusted text via env

@use code
@background plain

```yaml safe.yml
- name: Check PR title
  env:
    PR_TITLE: ${{ github.event.pull_request.title }}
  run: echo "$PR_TITLE"
```

## CI hardening checklist

@use checklist
@background plain

- [x] Top-level permissions: contents: read
- [x] Third-party actions pinned to full SHAs
- [ ] Replace static cloud keys with OIDC

## Treat CI like **production**

@use title
@background field

Every workflow you harden protects both your source code and your live cloud account.

@button Save this workflow checklist

```caption
CI pipelines are high-value targets because they touch both code and production deploy credentials. Pin actions to commit SHAs, default GITHUB_TOKEN to read-only, and pass PR text through env variables instead of inline shell interpolation.

#githubactions #security #devops #cicd
```
