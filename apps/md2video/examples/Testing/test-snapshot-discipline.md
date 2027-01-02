---
app: md2video
version: 1
title: Avoid Blind Giant Snapshot Tests
format: wide
theme: dark
accent: "#39aed0"
transition: sheet
voice: am_michael
music: none
---

# Avoid Blind Giant Snapshot Tests

@use title

Assert exact meaningful values instead of 500-line snaps

@say Reserve snapshots for tiny serialized structures; avoid auto-updating huge UI dumps without reading.

## Key points to watch

@use cards

- :save: Review fatigue: Reviewers blindly approve huge diffs
- :file-text: Brittle noise: Harmless class tweak breaks tests
- :activity: Targeted asserts: State exactly what must never change

@say Review fatigue, Reviewers blindly approve huge diffs
@say Brittle noise, Harmless class tweak breaks tests
@say Targeted asserts, State exactly what must never change

## Practical example

@use code

```text
Good: expect(error).toEqual({ code: "EMPTY", status: 400 })
Risk: expect(wholePage).toMatchSnapshot()
```

@say Assert exact meaningful values instead of 500-line snaps

## Rollout checklist

@use checklist

- [x] Review fatigue verified in staging
- [ ] Brittle noise verified in staging
- [ ] Targeted asserts verified in staging

@say Confirm review fatigue and brittle noise before shipping.
