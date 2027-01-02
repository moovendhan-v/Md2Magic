---
app: md2image
version: 1
title: Modern Container CI/CD Pipeline Blueprint
sizes: carousel, blog
theme: light
accent: "#1bc0a2"
background: grid
font: clean
---

# Modern Container CI/CD Pipeline **Blueprint**

@use title
@label DevOps

From git push to verified production rollout in six stages

## Copy-paste pattern

@use code
@background plain

```text
1. Lint & Typecheck   4. Build & Push (SHA)
2. Unit & Int Tests   5. Deploy Staging + Smoke
3. SAST & CVE Scan    6. Canary Prod + Alert Watch
```

## Three things to remember

@use cards

- :activity: Fast fail: Run cheap checks before Docker builds
- :check: Immutable SHA: Promote exact tested image digest
- :circle-check: Auto rollback: Verify /readyz post-deploy

## Before you ship

@use checklist
@background plain

- [x] Fast fail checked
- [ ] Immutable SHA checked
- [ ] Auto rollback checked

## Save this **DevOps** note

@use title
@background field

From git push to verified production rollout in six stages

@button Bookmark for later

```caption
Clean visual flow covering test, scan, build, sign, deploy, and smoke-check gates.

From git push to verified production rollout in six stages

#cicdpipeline #docker #githubactions
```
