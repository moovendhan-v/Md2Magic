---
app: md2image
version: 1
title: Guard Apps Against Prompt Injection
sizes: linkedin, x
theme: dark
accent: "#69dc18"
background: dots
font: mono
---

# Guard Apps Against Prompt **Injection**

@use title
@label Security

Treat LLM outputs and retrieved docs as untrusted input

## Step by step

@use steps
@background plain

1. Least privilege: Give AI tools narrow read-only scopes
2. Separate data: Never trust instructions embedded in PDFs
3. Escape output: Sanitize LLM HTML before rendering

## At a glance

@use code

```text
Untrusted input -> LLM -> Strict schema check -> Allow-listed tool
Require human approval on destructive actions!
```

## Quick check

@use checklist
@background plain

- [x] Least privilege checked
- [ ] Separate data checked
- [ ] Escape output checked

## Keep it **simple**

@use punch

```caption
Never let model output execute shell commands, raw SQL, or privileged actions without strict validation.

Treat LLM outputs and retrieved docs as untrusted input

#promptinjection #aisecurity #llm
```
