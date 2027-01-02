---
app: md2video
version: 1
title: Block Clickjacking with frame-ancestors
format: square
theme: light
accent: "#1c8d1c"
transition: circle
voice: bf_emma
music: none
---

# Block Clickjacking with frame-ancestors

@use title

Prevent attackers from embedding your app in hidden iframes

@say Set CSP frame-ancestors 'none' so external pages cannot trick users into blind clicks.

## Practical example

@use code

```http
Content-Security-Policy: frame-ancestors 'none'
X-Frame-Options: DENY
```

@say Prevent attackers from embedding your app in hidden iframes

## Step by step

@use steps

1. Modern header: Baseline current behavior first.
2. Allow-list embeds: Make the smallest safe change.
3. Protect actions: Monitor after rollout.

@say Start by checking modern header.
@say Apply allow-list embeds carefully.
@say Finish with protect actions and watch metrics.

## Remember this

@use cards

- :network: Modern header: Prefer CSP frame-ancestors
- :save: Allow-list embeds: Permit only explicit partner origins
- :file-text: Protect actions: Critical on billing and settings pages

@say Modern header, Prefer CSP frame-ancestors
@say Allow-list embeds, Permit only explicit partner origins
@say Protect actions, Critical on billing and settings pages
