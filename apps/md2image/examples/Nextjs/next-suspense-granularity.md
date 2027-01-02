---
app: md2image
version: 1
title: Stream Fast & Slow Panels Independently
sizes: linkedin, x
theme: light
accent: "#c96a13"
background: grid
font: clean
---

# Stream Fast & Slow Panels **Independently**

@use title
@label Nextjs

Wrap slow widgets individually instead of blocking the whole page

## Step by step

@use steps
@background plain

1. Better perceived speed: Users start reading right away
2. Prevent waterfalls: Kick off fetches in parallel
3. Exact skeletons: Prevent jumpy cumulative layout shifts

## At a glance

@use code

```text
Header & nav   -> rendered instantly
Orders list    -> streamed fast
Analytics card -> wrapped in its own <Suspense>
```

## Quick check

@use checklist
@background plain

- [x] Better perceived speed checked
- [ ] Prevent waterfalls checked
- [ ] Exact skeletons checked

## Keep it **simple**

@use punch

```caption
Show the page header and primary content immediately while analytics panels stream in.

Wrap slow widgets individually instead of blocking the whole page

#nextjssuspensestreaming
```
