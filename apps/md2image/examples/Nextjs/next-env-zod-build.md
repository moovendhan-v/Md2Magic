---
app: md2image
version: 1
title: Validate Required Build Env Vars in next.config
sizes: story, instagram
theme: light
accent: "#1a1c99"
background: plain
font: clean
---

# Validate Required Build Env Vars in **next.config**

@use title
@label Nextjs

Fail broken deploys at build time, not on first user click

## Step by step

@use steps
@background dots

1. Clean CI: Catches misconfigured Cloudflare/Vercel envs
2. Zero broken OG: Guarantees valid canonical URLs
3. Keep safe: Print missing var names, never secret values

## At a glance

@use code

```text
Missing SITE_URL? Fail build loudly right away
instead of rendering "https://undefined/about" in prod!
```

## Quick check

@use checklist
@background dots

- [x] Clean CI checked
- [ ] Zero broken OG checked
- [ ] Keep safe checked

## Keep it **simple**

@use punch

```caption
Check required public URLs and secrets early inside CI build checks.

Fail broken deploys at build time, not on first user click

#nextjsenvvalidation #ci
```
