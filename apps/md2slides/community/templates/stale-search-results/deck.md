<!-- layout: center -->
^ Frontend debugging
# The search box goes backwards
Why typing “cat” brings back results for “ca”
---
## Two requests finish in reverse
:::timeline style=h
- 0 ms | Send “ca”
- 90 ms | Send “cat”
- 180 ms | Show “cat”
- 410 ms | “ca” replaces it
:::
Note: Use the network panel to capture a fast second request behind a slow first one. These example times measure elapsed time since the first keystroke.
---
## Debouncing still leaves a race
### Fewer requests
- Wait for a pause before sending.
- A slow request can still be running.
|||
### One current result
- Mark each edit with a new number.
- Only the latest number may update the screen.
Note: Ask what happens when the user clears the box before the previous request returns.
---
## Guard both success and failure
```ts search.ts {3|4|7|9}
let latest = 0;
async function search(text: string) {
  const request = ++latest;
  if (!text) return showResults([]);
  try {
    const rows = await lookup(text);
    if (request === latest) showResults(rows);
  } catch (error) {
    if (request === latest) showError(error);
  }
}
```
Note: Keep the counter private to one search box. Advance it on every edit, including a clear. Apply the same guard to any loading indicator.
---
## Complete the older request last
| First request | Later edit | Expected screen |
| --- | --- | --- |
| Delayed success | “cat” succeeds | Cat results |
| Delayed error | “cat” succeeds | No error banner |
| Delayed success | Clear input | Empty list |
Note: Hold the first promise in a test, complete the second, then release the first. Verify the screen after both promises settle.
---
<!-- layout: statement -->
# The latest edit owns the screen
