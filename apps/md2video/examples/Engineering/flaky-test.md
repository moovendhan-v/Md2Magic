---
app: md2video
version: 1
title: Fix a flaky test
format: wide
theme: light
accent: "#1d65b0"
transition: slide
voice: eleanor
music: none
---

# Fix a flaky test

@use title

A Playwright test that loses a race

@say We click Save. The test fails. By the time we open the screenshot, the page says Saved.

## The failing assertion

@use code

```ts save.spec.ts
const status = page.getByRole("status")
await page.getByRole("button", { name: "Save" }).click()
await page.waitForTimeout(500)
expect(await status.textContent()).toBe("Saved")
```

@say The test sleeps for half a second, then reads the status once.
@say If the server is still working, we get the wrong text.

## Read the trace in order

@use timeline

- 0 ms: Click Save
- 500 ms: Test reads Saving
- 820 ms: Page shows Saved

@say In this example trace, clicking the button starts the request.
@say The timer expires while the request is in flight.
@say The confirmation arrives three hundred and twenty milliseconds too late for the test.

## Let Playwright retry the check

@use diff

```diff save.spec.ts
-await page.waitForTimeout(500)
-expect(await status.textContent()).toBe("Saved")
+await expect(status).toHaveText("Saved")
```

@say Drop the sleep and pass the locator to the assertion.
@say Playwright checks again until the text matches or the assertion times out.

## Repeat without test retries

@use terminal

```console
$ npx playwright test save.spec.ts --repeat-each=20 --retries=0
```

@say Reset the form before each run. Repeat the test twenty times with retries off so a failure stays visible.

## Check both outcomes

@use versus

### Failed save

- Return a server error
- Expect a visible error
- Never show Saved

### Slow save

- Delay a successful response
- Show Saving first
- Finish with Saved

@say In a separate test, return an error and check that the page reports it.
@say Then delay a successful save by a second. The new assertion should pass even on the slow path.
