---
app: md2video
version: 1
title: Find a memory leak
format: wide
theme: dark
accent: "#7357d3"
transition: sheet
voice: af_heart
music: none
---

# Find a memory leak

@use title

The panel that stayed after closing

@say Our app gets slower every time we reopen a chart. Closing the panel removes it from the screen. Does it leave memory too?

## Make the leak repeatable

@use cycle

- Open: Show the chart
- Close: Remove the panel
- Collect: Run garbage collection
- Inspect: Count detached panels

@say Open the chart in a fresh tab.
@say Close it and let any animations finish.
@say In the browser's memory tools, collect garbage.
@say Take a heap snapshot and count detached chart panels. Repeat with the same chart.

## Example snapshot counts

@use line

| Cycles | Panels retained |
| --- | --- |
| 0 | 0 |
| 5 | 5 |
| 10 | 10 |
| 15 | 15 |

@say In this example, each open and close leaves one more panel behind.
@say Select a detached panel in the snapshot and follow its retainers.

## What keeps the panel alive?

@use layers

- Window: Owns the resize listener
- Handler: Captures the panel
- Panel: Detached from the page

@say Start with the detached panel.
@say A resize handler still refers to it.
@say The window keeps that handler alive for the lifetime of the page.

## Return a cleanup function

@use code

```js chart.js
function mount(panel) {
  const resize = () => drawChart(panel)
  window.addEventListener("resize", resize)

  return () => {
    window.removeEventListener("resize", resize)
    panel.remove()
  }
}
```

@say Keep a reference to the function you registered.
@say On every close path, call the cleanup function returned by mount. It removes that exact listener before removing the panel.

## Repeat the experiment

@use checklist

- [ ] Detached count returns to baseline
- [ ] Closed charts ignore resize events
- [ ] Reopened chart redraws once

@say Repeat the same cycles in a fresh tab. Check the retained count after garbage collection.
@say Dispatch a resize event after closing and verify that the old chart never draws.
@say Reopen the panel. One resize should now trigger exactly one redraw.
