---
app: md2image
version: 1
title: Read ^ and ~ in package.json Accurately
sizes: story, instagram
theme: light
accent: "#b54626"
background: grid
font: narrow
---

# Read ^ and ~ in package.json **Accurately**

@use title
@label Node

Stop guessing which versions npm install may pull

## Step by step

@use steps
@background plain

1. Lockfile rules: npm ci always installs exact locked SHA
2. Zero minor trap: ^0.2.3 only bumps patches (<0.3.0)
3. Audit updates: Group routine bumps weekly

## At a glance

@use code

```text
^1.2.3 -> >=1.2.3 <2.0.0  (minor + patch)
~1.2.3 -> >=1.2.3 <1.3.0  (patch only)
 1.2.3 -> exact version only
```

## Quick check

@use checklist
@background plain

- [x] Lockfile rules checked
- [ ] Zero minor trap checked
- [ ] Audit updates checked

## Keep it **simple**

@use punch

```caption
Quick chart translating caret, tilde, exact, and range SemVer specifiers.

Stop guessing which versions npm install may pull

#semvercarettilde #packagejson
```
