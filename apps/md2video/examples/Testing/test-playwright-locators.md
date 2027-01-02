---
app: md2video
version: 1
title: Use Resilient Playwright Role Locators
format: square
theme: dark
accent: "#a431e3"
transition: circle
voice: af_heart
music: none
---

# Use Resilient Playwright Role Locators

@use title

Stop CSS class refactors from breaking E2E tests

@say Query buttons and inputs by ARIA role and accessible label instead of fragile DOM selectors.

## Practical example

@use diff

```diff
-await page.click(".btn-primary.ml-4");
+await page.getByRole("button", { name: "Save" }).click();
```

@say Stop CSS class refactors from breaking E2E tests

## Step by step

@use steps

1. A11y bonus: Baseline current behavior first.
2. Survives redesign: Make the smallest safe change.
3. Auto waits: Monitor after rollout.

@say Start by checking a11y bonus.
@say Apply survives redesign carefully.
@say Finish with auto waits and watch metrics.

## Remember this

@use cards

- :server: A11y bonus: Forces real labels and semantic roles
- :network: Survives redesign: Styling changes never break tests
- :save: Auto waits: Built-in actionability checks

@say A11y bonus, Forces real labels and semantic roles
@say Survives redesign, Styling changes never break tests
@say Auto waits, Built-in actionability checks
