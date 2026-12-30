---
app: md2image
version: 1
title: Fix a flaky save test
sizes: carousel
theme: dark
accent: "#22d3ee"
background: grid
font: mono
---

# The **save test** flakes

@use chat
@label Playwright · CI failure

- CI: Expected “Saved”. Received “Saving…”
- Dev: How long did we wait?
- CI: Exactly 250 milliseconds.
- Dev: And when did the save finish?
- CI: After the assertion.

## Reproduce the race

@use steps
@background plain

1. Start with a fresh, unsaved draft.
2. Delay the save response by one second.
3. Run the test with retries off.
4. Check that it fails while saving.

## Wait for the **result**

@use code

```diff save.spec.ts
 await saveButton.click();
- await page.waitForTimeout(250);
- const text = await status.textContent();
- expect(text).toBe('Saved');
+ await expect(status).toHaveText('Saved');
```

## What changed?

@use versus
@background plain

### Fixed sleep

- Always waits 250 ms
- Reads the status once
- Misses slow responses

### Locator assertion

- Checks immediately
- Retries until the timeout
- Stops when the text matches

## Prove the fix

@use checklist
@background glow

- [ ] Fast success passes.
- [ ] Delayed success passes.
- [ ] A failed save fails the assertion.
- [ ] Reloading shows the saved edit.

```caption
The test guessed when the request would finish. Make status a Playwright locator for the save message and wait for its text. Keep the delayed response in a test so the race stays reproducible.
```
