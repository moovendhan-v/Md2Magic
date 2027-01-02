---
app: md2video
version: 1
title: Detect CloudFormation Drift
format: wide
theme: dark
accent: "#b4d039"
transition: wipe
voice: am_michael
music: none
---

# Detect CloudFormation Drift

@use title

Find manual console edits that break IaC trust

@say Run drift detection regularly to spot security groups or IAM rules edited outside templates.

## Key points to watch

@use cards

- :save: Console edits: Silent drift breaks next deploy
- :file-text: Schedule checks: Alert when DRIFTED status appears
- :activity: Fix in code: Backport or revert manual changes

@say Console edits, Silent drift breaks next deploy
@say Schedule checks, Alert when DRIFTED status appears
@say Fix in code, Backport or revert manual changes

## Practical example

@use terminal

```console
$ aws cloudformation detect-stack-drift --stack-name app-prod
```

@say Find manual console edits that break IaC trust

## Rollout checklist

@use checklist

- [x] Console edits verified in staging
- [ ] Schedule checks verified in staging
- [ ] Fix in code verified in staging

@say Confirm console edits and schedule checks before shipping.
