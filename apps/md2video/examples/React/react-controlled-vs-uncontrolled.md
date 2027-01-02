---
app: md2video
version: 1
title: Pick Controlled vs Uncontrolled Inputs
format: square
theme: dark
accent: "#d84fc5"
transition: cut
voice: af_heart
music: none
---

# Pick Controlled vs Uncontrolled Inputs

@use title

Keep large forms snappy without unnecessary re-renders

@say Use controlled state for live validation and uncontrolled FormData or React Hook Form for big forms.

## Practical example

@use code

```tsx
function onSubmit(e: FormEvent<HTMLFormElement>) {
  const data = new FormData(e.currentTarget);
}
```

@say Keep large forms snappy without unnecessary re-renders

## Step by step

@use steps

1. No lag typing: Baseline current behavior first.
2. Never mix: Make the smallest safe change.
3. Schema check: Monitor after rollout.

@say Start by checking no lag typing.
@say Apply never mix carefully.
@say Finish with schema check and watch metrics.

## Remember this

@use cards

- :refresh-cw: No lag typing: Large forms avoid full-tree renders
- :eye: Never mix: Never switch value undefined to string
- :tag: Schema check: Validate FormData with Zod on submit

@say No lag typing, Large forms avoid full-tree renders
@say Never mix, Never switch value undefined to string
@say Schema check, Validate FormData with Zod on submit
