---
app: md2video
version: 1
title: Enable RuntimeDefault Seccomp
format: tall
theme: light
accent: "#51b71a"
transition: zoom
voice: bf_emma
music: none
---

# Enable RuntimeDefault Seccomp

@use title

Cut risky Linux syscalls from every container

@say Set seccompProfile RuntimeDefault at the pod spec level to restrict dangerous kernel calls.

## Why it matters

@use cards

- :file-text: Zero breakage: Most web apps run cleanly under default
- :activity: Smaller attack surface: Blocks unused kernel syscalls
- :check: Required by Restricted: Standard CIS hardening step

@say Zero breakage, Most web apps run cleanly under default
@say Smaller attack surface, Blocks unused kernel syscalls
@say Required by Restricted, Standard CIS hardening step

## Quick snippet

@use code

```yaml
securityContext:
  seccompProfile:
    type: RuntimeDefault
```

@say Set seccompProfile RuntimeDefault at the pod spec level to restrict dangerous kernel calls.

## The takeaway

@use words

Cut risky Linux syscalls from every container

@say Keep enable runtimedefault seccomp simple, repeatable, and verified in CI.
