---
app: md2video
version: 1
title: Route Reviews Automatically with CODEOWNERS
format: square
theme: dark
accent: "#2638d9"
transition: circle
voice: am_michael
music: none
---

# Route Reviews Automatically with CODEOWNERS

@use title

Ensure security and infra paths always get domain reviewers

@say Add a .github/CODEOWNERS file so sensitive directories auto-request the right team on PRs.

## Practical example

@use code

```text
/infra/             @org/platform
/src/auth/          @org/security
*.sql               @org/database
```

@say Ensure security and infra paths always get domain reviewers

## Step by step

@use steps

1. Auto-assigned: Baseline current behavior first.
2. High leverage: Make the smallest safe change.
3. Keep current: Monitor after rollout.

@say Start by checking auto-assigned.
@say Apply high leverage carefully.
@say Finish with keep current and watch metrics.

## Remember this

@use cards

- :activity: Auto-assigned: No guessing who owns a module
- :check: High leverage: Protects IAM, SQL, and auth paths
- :circle-check: Keep current: Update when team ownership shifts

@say Auto-assigned, No guessing who owns a module
@say High leverage, Protects IAM, SQL, and auth paths
@say Keep current, Update when team ownership shifts
