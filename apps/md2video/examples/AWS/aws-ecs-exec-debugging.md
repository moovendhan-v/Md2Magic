---
app: md2video
version: 1
title: Debug Fargate Containers with ECS Exec
format: tall
theme: dark
accent: "#db244e"
transition: zoom
voice: af_heart
music: none
---

# Debug Fargate Containers with ECS Exec

@use title

Inspect running tasks safely without SSH

@say Use ECS Exec with IAM permissions to open an interactive shell in a failing Fargate task.

## Why it matters

@use cards

- :activity: Prod cautious: Enable only for break-glass roles
- :check: SSM backed: Logged automatically to CloudTrail
- :circle-check: Fix properly: Never patch code inside live tasks

@say Prod cautious, Enable only for break-glass roles
@say SSM backed, Logged automatically to CloudTrail
@say Fix properly, Never patch code inside live tasks

## Quick snippet

@use terminal

```console
$ aws ecs execute-command --cluster prod \
  --task "$TASK_ID" --container api --interactive --command "/bin/sh"
```

@say Use ECS Exec with IAM permissions to open an interactive shell in a failing Fargate task.

## The takeaway

@use words

Inspect running tasks safely without SSH

@say Keep debug fargate containers with ecs exec simple, repeatable, and verified in CI.
