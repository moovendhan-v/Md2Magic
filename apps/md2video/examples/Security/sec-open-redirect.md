---
app: md2video
version: 1
title: Block Open Redirect Phishing Links
format: square
theme: light
accent: "#af360e"
transition: cut
voice: bm_george
music: none
---

# Block Open Redirect Phishing Links

@use title

Validate ?next= URLs to stay on your own origin

@say Never pass raw query string redirect targets directly to res.redirect after login.

## Practical example

@use code

```ts
const next = rawNext.startsWith("/") && !rawNext.startsWith("//")
  ? rawNext : "/dashboard";
```

@say Validate ?next= URLs to stay on your own origin

## Step by step

@use steps

1. Phishing trap: Baseline current behavior first.
2. Block //evil.com: Make the smallest safe change.
3. Allow-list hosts: Monitor after rollout.

@say Start by checking phishing trap.
@say Apply block //evil.com carefully.
@say Finish with allow-list hosts and watch metrics.

## Remember this

@use cards

- :clock: Phishing trap: Attackers abuse trusted login domains
- :refresh-cw: Block //evil.com: Protocol-relative URLs escape host
- :eye: Allow-list hosts: Permit only exact approved paths

@say Phishing trap, Attackers abuse trusted login domains
@say Block //evil.com, Protocol-relative URLs escape host
@say Allow-list hosts, Permit only exact approved paths
