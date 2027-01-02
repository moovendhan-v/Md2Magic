---
app: md2video
version: 1
title: Stop Layout Shifts with CSS aspect-ratio
format: wide
theme: dark
accent: "#cf5630"
transition: sheet
voice: am_michael
music: none
---

# Stop Layout Shifts with CSS aspect-ratio

@use title

Reserve exact media space before images or videos load

@say Set aspect-ratio on cards and video embeds so text never jumps while media downloads.

## Key points to watch

@use cards

- :activity: Zero CLS: Keeps page steady during slow loads
- :check: Crop cleanly: object-fit cover avoids squashing
- :circle-check: Works on iframes: Ideal for YouTube embeds

@say Zero CLS, Keeps page steady during slow loads
@say Crop cleanly, object-fit cover avoids squashing
@say Works on iframes, Ideal for YouTube embeds

## Practical example

@use code

```css
.thumb {
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
```

@say Reserve exact media space before images or videos load

## Rollout checklist

@use checklist

- [x] Zero CLS verified in staging
- [ ] Crop cleanly verified in staging
- [ ] Works on iframes verified in staging

@say Confirm zero cls and crop cleanly before shipping.
