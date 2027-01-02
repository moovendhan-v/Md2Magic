---
app: md2image
version: 1
title: Avoid pickle on Untrusted Data Always
sizes: instagram, linkedin
theme: light
accent: "#8717c4"
background: grid
font: clean
---

# Avoid pickle on Untrusted Data **Always**

@use title
@label Python

Never deserialize user payloads with pickle or yaml.load

## Key takeaways

@use cards
@background plain

- :activity: RCE risk: Crafted pickle payloads run shell commands
- :check: Safe default: Always prefer JSON for wire formats
- :circle-check: Check bandit/ruff: S301 flags pickle automatically

## Quick reference

@use code

```diff
-data = yaml.load(raw)
+data = yaml.safe_load(raw)
```

## Action checklist

@use checklist
@background plain

- [x] RCE risk checked
- [ ] Safe default checked
- [ ] Check bandit/ruff checked

## Save this **Python** note

@use title
@background field

Never deserialize user payloads with pickle or yaml.load

@button Bookmark for later

```caption
pickle executes arbitrary Python code on load — stick to JSON or yaml.safe_load().

Never deserialize user payloads with pickle or yaml.load

#picklerce #yamlsafeload #pythonsecurity
```
