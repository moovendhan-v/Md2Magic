---
app: md2image
version: 1
title: Three Broken CORS Configurations to Avoid
sizes: story, instagram
theme: dark
accent: "#e1334f"
background: grid
font: bold
---

# Three Broken CORS Configurations to **Avoid**

@use title
@label Security

Spot wildcard credentials, origin reflection, and null bugs

## Step by step

@use steps
@background plain

1. Good rule: Check exact match against static Set
2. Include Vary: Add Vary: Origin on dynamic replies
3. No regex traps: Watch evil-example.com matching

## At a glance

@use code

```text
BAD 1: Allow-Origin: * + Allow-Credentials: true
BAD 2: Reflecting any req.headers.origin directly
BAD 3: Allow-Origin: null (sandboxed iframes send null)
```

## Quick check

@use checklist
@background plain

- [x] Good rule checked
- [ ] Include Vary checked
- [ ] No regex traps checked

## Keep it **simple**

@use punch

```caption
Never copy request Origin blindly into Access-Control-Allow-Origin headers.

Spot wildcard credentials, origin reflection, and null bugs

#corsmisconfig #originreflection
```
