---
app: md2image
version: 1
title: SAST vs DAST vs SCA Explained
sizes: instagram, linkedin
theme: dark
accent: "#b2d747"
background: plain
font: mono
---

# SAST vs DAST vs SCA **Explained**

@use title
@label Security

Understand which security scanner catches which bug class

## Key takeaways

@use cards
@background dots

- :clock: Fast PR checks: Run SAST + SCA on every pull request
- :refresh-cw: Nightly DAST: Test staging without blocking devs
- :eye: Triage noise: Focus on reachable exploitable issues

## Quick reference

@use code

```text
SAST: scans your source code (Semgrep, CodeQL)
SCA:  scans third-party packages (Trivy, Dependabot)
DAST: probes running HTTP app (ZAP, Nuclei)
```

## Action checklist

@use checklist
@background dots

- [x] Fast PR checks checked
- [ ] Nightly DAST checked
- [ ] Triage noise checked

## Save this **Security** note

@use title
@background field

Understand which security scanner catches which bug class

@button Bookmark for later

```caption
Combine static code checks, dependency scans, and dynamic runtime tests in clean CI layers.

Understand which security scanner catches which bug class

#sastdastsca #semgrep #codeql #trivy
```
