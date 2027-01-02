---
app: md2video
version: 1
title: Workspaces vs Separate Directories
format: square
theme: light
accent: "#24b7b5"
transition: slide
voice: bf_emma
music: none
---

# Workspaces vs Separate Directories

@use title

Isolate prod state cleanly from dev and staging

@say Prefer separate root directories per environment when blast radius and IAM roles differ.

## Practical example

@use code

```text
envs/
  dev/main.tf
  staging/main.tf
  prod/main.tf
```

@say Isolate prod state cleanly from dev and staging

## Step by step

@use steps

1. Workspace risk: Baseline current behavior first.
2. Dir isolation: Make the smallest safe change.
3. Shared logic: Monitor after rollout.

@say Start by checking workspace risk.
@say Apply dir isolation carefully.
@say Finish with shared logic and watch metrics.

## Remember this

@use cards

- :layers: Workspace risk: Easy to forget which one is active
- :gauge: Dir isolation: Separate accounts, providers, and state
- :clock: Shared logic: Call the same versioned module

@say Workspace risk, Easy to forget which one is active
@say Dir isolation, Separate accounts, providers, and state
@say Shared logic, Call the same versioned module
