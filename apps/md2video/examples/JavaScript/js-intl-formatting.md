---
app: md2video
version: 1
title: Format Dates & Money with Intl
format: square
theme: light
accent: "#2524b7"
transition: cut
voice: bf_emma
music: none
---

# Format Dates & Money with Intl

@use title

Stop shipping heavy formatting libraries for simple locales

@say Use built-in Intl.NumberFormat and Intl.DateTimeFormat for accurate global currency and dates.

## Practical example

@use code

```js
new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR",
}).format(12500);
```

@say Stop shipping heavy formatting libraries for simple locales

## Step by step

@use steps

1. Zero bundle cost: Baseline current behavior first.
2. Locale aware: Make the smallest safe change.
3. RelativeTime: Monitor after rollout.

@say Start by checking zero bundle cost.
@say Apply locale aware carefully.
@say Finish with relativetime and watch metrics.

## Remember this

@use cards

- :layers: Zero bundle cost: Built right into browsers and Node
- :gauge: Locale aware: Handles grouping, symbols, and plurals
- :clock: RelativeTime: Built-in '3 days ago' formatting

@say Zero bundle cost, Built right into browsers and Node
@say Locale aware, Handles grouping, symbols, and plurals
@say RelativeTime, Built-in '3 days ago' formatting
