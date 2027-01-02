---
app: md2image
version: 1
title: Top 5 API Security Risks to Check First
sizes: story, instagram
theme: dark
accent: "#eaa33e"
background: gradient
font: mono
---

# Top 5 API Security Risks to Check **First**

@use title
@label Security

Focus effort on BOLA, broken auth, SSRF, and mass assignment

## Step by step

@use steps
@background plain

1. Automate tests: Write cross-tenant negative tests
2. Minimal DTOs: Return only fields UI renders
3. Review edges: Every public route needs auth + limits

## At a glance

@use code

```text
1. BOLA / IDOR (missing ownership check)
2. Broken Authentication (weak tokens/no limits)
3. Excessive Data Exposure (leaking full DB rows)
4. Lack of Rate Limiting (scraping & brute force)
5. SSRF (fetching untrusted internal URLs)
```

## Quick check

@use checklist
@background plain

- [x] Automate tests checked
- [ ] Minimal DTOs checked
- [ ] Review edges checked

## Keep it **simple**

@use punch

```caption
Visual summary of the real-world API flaws that appear in pentests again and again.

Focus effort on BOLA, broken auth, SSRF, and mass assignment

#owaspapitop10 #bola #apisecurity
```
