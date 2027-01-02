---
app: md2video
version: 1
title: SSH-Free Access via SSM Session Manager
format: tall
theme: dark
accent: "#4845d9"
transition: fade
voice: am_michael
music: none
---

# SSH-Free Access via SSM Session Manager

@use title

Close port 22 completely on EC2 instances

@say Connect to private EC2 instances through AWS Systems Manager with IAM auth and full session logs.

## Why it matters

@use cards

- :tag: No bastion: Drop public IPs and SSH key files
- :database: IAM control: Revoke access centrally anytime
- :server: Audit trail: Log shell commands to CloudWatch

@say No bastion, Drop public IPs and SSH key files
@say IAM control, Revoke access centrally anytime
@say Audit trail, Log shell commands to CloudWatch

## Quick snippet

@use terminal

```console
$ aws ssm start-session --target i-0123456789abcdef0
```

@say Connect to private EC2 instances through AWS Systems Manager with IAM auth and full session logs.

## The takeaway

@use words

Close port 22 completely on EC2 instances

@say Keep ssh-free access via ssm session manager simple, repeatable, and verified in CI.
