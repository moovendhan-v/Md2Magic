---
app: md2video
version: 1
title: Design Friendly Accessible Form Errors
format: tall
theme: dark
accent: "#e69c37"
transition: zoom
voice: am_michael
music: none
---

# Design Friendly Accessible Form Errors

@use title

Show clear inline errors tied via aria-describedby

@say Validate on submit or blur (not every keystroke) and link error text right to the input.

## Why it matters

@use cards

- :tag: Respectful UX: Wait until user finishes typing
- :database: Keep input: Never wipe filled fields on error
- :server: Clear copy: Say how to fix, not just 'Invalid'

@say Respectful UX, Wait until user finishes typing
@say Keep input, Never wipe filled fields on error
@say Clear copy, Say how to fix, not just 'Invalid'

## Quick snippet

@use code

```html
<input id="email" type="email" aria-invalid="true" aria-describedby="email-err">
<p id="email-err">Enter a valid email address.</p>
```

@say Validate on submit or blur (not every keystroke) and link error text right to the input.

## The takeaway

@use words

Show clear inline errors tied via aria-describedby

@say Keep design friendly accessible form errors simple, repeatable, and verified in CI.
