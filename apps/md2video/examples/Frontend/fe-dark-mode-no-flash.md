---
app: md2video
version: 1
title: Prevent Dark Mode Flash on Load
format: wide
theme: light
accent: "#1daa97"
transition: sheet
voice: bf_emma
music: none
---

# Prevent Dark Mode Flash on Load

@use title

Apply saved theme class in a tiny inline head script

@say Set data-theme on <html> before CSS paints so dark-mode visitors never get blinded by a white flash.

## Key points to watch

@use cards

- :database: Instant paint: Runs before body renders
- :server: CSS variables: Swap colors cleanly via tokens
- :network: Respect OS: Fall back to prefers-color-scheme

@say Instant paint, Runs before body renders
@say CSS variables, Swap colors cleanly via tokens
@say Respect OS, Fall back to prefers-color-scheme

## Practical example

@use code

```html
<script>
const t = localStorage.getItem("theme") || "dark";
document.documentElement.dataset.theme = t;
</script>
```

@say Apply saved theme class in a tiny inline head script

## Rollout checklist

@use checklist

- [x] Instant paint verified in staging
- [ ] CSS variables verified in staging
- [ ] Respect OS verified in staging

@say Confirm instant paint and css variables before shipping.
